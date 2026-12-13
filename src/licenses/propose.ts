/* A city with no filings in the library (docs/AUTONOMY.md, item 1). When Odelia researches a licence the library
   doesn't hold, she reads the agency's own page and saves its sentence (skill_save, kind license). That reading used to
   stay in one workspace: the next business in the same city got "We'll confirm" again. Now each sentence also becomes
   a registry proposal: an anonymized network lesson (kind place, official, the page in source_url) that the nightly
   quality run lists in the "Registry proposals from research" issue, and the fixing task (docs/FLOW-RUNS.md) re-reads
   the page, proves the sentence fail closed (src/forms/proof.ts) and adds the entry. Nothing here is a fact until that
   re-read: a proposal is a lead, never the source, and it's never shown to a business as a claim.

   Pure: the server (agent-run learnFromRun) sends what this returns through lesson_add; scripts/registry-proposals.ts
   reads them back with parseProposal. */
import type { Skill, Workspace } from "../model";
import { placeKey, scrubLesson, slug, type Lesson, type NewLesson } from "../learning";
import { stateCode } from "../counties";
import { agencyUrlOk } from "../security/registry";
import { detectInjection } from "../security/detect";
import { daysFromNow } from "../time";

export const PROPOSAL_EN = "Registry proposal: ";
export const PROPOSAL_ZH = "登记建议：";
const MAX = 420;
const US = /^(us|usa|u\.s\.a?\.?|united states( of america)?|america|美国)$/i;

/** The network key for a researched place, the way the next business's own keys are made (src/learning.ts lessonKeys):
 *  "Irvine, CA" is place:irvine-ca (a US workspace keeps its state), "Almaty, Kazakhstan" is place:almaty (a workspace
 *  abroad keeps no region). The state is read however it's written: "Irvine, California", "Irvine, CA 92618" and
 *  "Irvine, CA, USA" are Irvine's too. A place that names a country other than the US keeps no state, whatever its
 *  region's letters look like ("Perth, WA, Australia", "Cagliari, CA, Italia"), and neither does the business's own
 *  city abroad. Null when there's no city to key it by. */
export function proposalKey(place: string, w?: Pick<Workspace, "meta">): string | null {
  const parts = String(place ?? "").split(/[,，]/).map(s => s.trim()).filter(Boolean);
  const city = parts[0];
  if (!city || city.length < 2 || city.length > 60) return null;
  const rest = parts.slice(1).map(p => p.replace(/\s+\d{5}(-\d{4})?$/, "").trim());
  const last = rest[rest.length - 1];
  const abroad = (!!last && !US.test(last) && !regionCode(last))
    || (!!w?.meta?.city && w.meta.region === "" && slug(w.meta.city) === slug(city));
  const st = abroad ? "" : rest.map(regionCode).find(Boolean) ?? "";
  const key = st ? placeKey(city, st) : placeKey(city);
  return key.length > 7 ? key : null;
}
const regionCode = (p: string) => /^PR$/i.test(p) || /^puerto rico$/i.test(p) ? "PR" : stateCode(p);

const quoteOk = (q: string) => q.length >= 12 && q.length <= 400 && !/["“”]/.test(q) && detectInjection(q).verdict === "clean";

/** The lesson text for one sentence: as much of the name and agency as fits, the sentence always whole (a cut quote
 *  could no longer be proved on the page). */
function textFor(name: string, agency: string, quote: string, zh: boolean): string {
  const head = zh ? PROPOSAL_ZH : PROPOSAL_EN, says = zh ? "机构官网原文：" : "The agency's page says: ";
  const tries = [
    zh ? `${head}${name}（${agency}）。${says}"${quote}"` : `${head}${name}, issued by ${agency}. ${says}"${quote}"`,
    zh ? `${head}${name}。${says}"${quote}"` : `${head}${name}. ${says}"${quote}"`,
    `${head}${says}"${quote}"`,
  ].filter(t => !/（）|, issued by \./.test(t));
  return tries.find(t => t.length <= MAX) ?? "";
}

/** Each sentence a licence skill read today, as a registry proposal for the network. Only an agency's own https page,
 *  a whole sentence with nothing in it for an AI to follow, and nothing about this business (scrubLesson with its
 *  workspace: no names, addresses, numbers). At most three per skill. */
export function proposalsFrom(skill: Pick<Skill, "kind" | "place" | "sources" | "name" | "body">, today: string, w?: Workspace): NewLesson[] {
  if (skill.kind !== "license" || !skill.place || !skill.sources?.length) return [];
  const key = proposalKey(skill.place, w);
  if (!key) return [];
  const name = String(skill.name?.en ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const agency = (/\n\nAgency: ([^\n]{2,160})/.exec(skill.body ?? "")?.[1] ?? "").trim();
  const out: NewLesson[] = [];
  for (const s of skill.sources) {
    if (s.read !== today || !/^https:\/\/[^\s]+$/.test(s.url) || s.url.length >= 400 || !agencyUrlOk(s.url)) continue;
    const quote = String(s.quote ?? "").replace(/\s+/g, " ").trim();
    if (!quoteOk(quote)) continue;
    const en = scrubLesson(textFor(name, agency, quote, false), w);
    if (!en) continue;
    const zh = scrubLesson(textFor(name, agency, quote, true), w) ?? en;
    if (out.some(o => o.text.en === en)) continue;
    out.push({ kind: "place", key, text: { en, zh }, source_url: s.url, official: true });
    if (out.length >= 3) break;
  }
  return out;
}

/** What a business's run read today, across its licence skills: the proposals to send, at most six a run (the network
 *  takes at most thirty votes a day from one business). */
export function proposalsFor(w: Workspace, today: string): NewLesson[] {
  const out: NewLesson[] = [];
  for (const s of w.skills ?? []) for (const p of proposalsFrom(s, today, w)) if (out.length < 6 && !out.some(o => idOf(o) === idOf(p))) out.push(p);
  return out;
}

/** The page a proposal rests on, as two reads of it are one page: the host in lower case and without "www.", no
 *  fragment, no trailing slash ("https://www.irvine.gov/Business-License/#apply" and "https://irvine.gov/Business-License"
 *  are one page; the path keeps its case, since a server may not). */
export function pageOf(url: string): string {
  try {
    const u = new URL(String(url ?? "").trim());
    return `${u.protocol}//${u.host.toLowerCase().replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "")}${u.search}`;
  } catch { return String(url ?? "").trim(); }
}

/** The sentence, as two reads of it are one sentence: the same letters and words, whatever the spacing, the curly or
 *  straight apostrophe, the case or a closing full stop. A word changed is another sentence. */
export const sentenceOf = (q: string) => String(q ?? "").normalize("NFKC").replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"')
  .replace(/\s+/g, " ").trim().replace(/[.。]$/, "").toLowerCase();

/** One read's identity: its place, its page and its sentence. Not the licence's name or its agency, which each business
 *  words its own way ("Business license in Irvine", "Irvine business license"). Null for a lesson that isn't a proposal. */
export function readOf(l: { key: string; text: { en: string }; source_url?: string | null }): string | null {
  const p = parseProposal({ key: l.key, text_en: l.text?.en ?? "", source_url: l.source_url });
  return p ? `${p.key}\n${pageOf(p.url)}\n${sentenceOf(p.quote)}` : null;
}

/** The network counts a read once per business on one lesson, and lesson_add finds that lesson by its whole text. So a
 *  second business that read the same page and sentence but named the licence its own way made a second candidate, and
 *  neither ever reached two businesses (docs/AUTONOMY.md item 6). This sends it as the proposal already there: the
 *  earlier text, most-read first, so the second read is a second business on the first lesson. Unchanged when no
 *  earlier proposal has this place, page and sentence. Pure; the server reads the earlier ones (agent-run
 *  learnFromRun). */
export function asEarlierRead(n: NewLesson, earlier: Pick<Lesson, "key" | "text" | "source_url" | "businesses">[]): NewLesson {
  const me = readOf(n);
  if (!me) return n;
  const same = earlier.filter(e => e.key === n.key && readOf(e) === me).sort((a, b) => (b.businesses ?? 0) - (a.businesses ?? 0))[0];
  return same && same.text.en !== n.text.en ? { ...n, text: { en: same.text.en, zh: same.text.zh || same.text.en } } : n;
}

const idOf = (l: NewLesson) => readOf(l) ?? `${l.key}\n${l.text.en}`;

/** proposalsFor on the server's own day: skill_save stamps each source with daysFromNow(0) in the same process. */
export const proposalsToday = (w: Workspace) => proposalsFor(w, daysFromNow(0));

export type Proposal = { key: string; licence?: string; agency?: string; quote: string; url: string };

/** A proposal read back from the network (scripts/registry-proposals.ts): its key, the licence and agency when the
 *  text kept them, and the sentence. Null for any other lesson, or one whose text says anything else. */
export function parseProposal(row: { key: string; text_en: string; source_url?: string | null }): Proposal | null {
  const t = String(row.text_en ?? "");
  if (!t.startsWith(PROPOSAL_EN) || !row.source_url || !agencyUrlOk(row.source_url) || !/^place:/.test(row.key)) return null;
  const m = /^Registry proposal: (?:(.+?)(?:, issued by (.+?))?\. )?The agency's page says: "([^"]{12,400})"$/.exec(t);
  if (!m || detectInjection(t).verdict !== "clean") return null;
  return { key: row.key, ...(m[1] ? { licence: m[1] } : {}), ...(m[2] ? { agency: m[2] } : {}), quote: m[3], url: row.source_url };
}

export type Lead = { licence?: string; agency?: string; page: string; page_said: string; read_by: number };

/** The next business in that city (docs/AUTONOMY.md item 6): until the fixing task proves a proposal and adds it to the
 *  library, license_rules hands it to her as the page to re-read that day, never as a claim. Only proposals for these
 *  place keys, that still parse (a government's page, one clean sentence), that no more businesses contradicted than
 *  confirmed; one per page and sentence, most-read first, at most five. Pure. */
export function leadsFrom(ls: Pick<Lesson, "key" | "text" | "source_url" | "businesses" | "confirms" | "contradicts">[], keys: string[]): Lead[] {
  const out: Lead[] = [];
  const sorted = [...ls].sort((a, b) => (b.businesses ?? 0) - (a.businesses ?? 0));
  for (const l of sorted) {
    if (!keys.includes(l.key) || (l.contradicts ?? 0) >= (l.confirms ?? 0)) continue;
    const p = parseProposal({ key: l.key, text_en: l.text?.en ?? "", source_url: l.source_url });
    if (!p || out.some(o => pageOf(o.page) === pageOf(p.url) && sentenceOf(o.page_said) === sentenceOf(p.quote))) continue;
    out.push({ ...(p.licence ? { licence: p.licence } : {}), ...(p.agency ? { agency: p.agency } : {}), page: p.url, page_said: p.quote, read_by: l.businesses ?? 1 });
    if (out.length >= 5) break;
  }
  return out;
}

/** The place keys a license_rules question reads leads for: the place asked about, else the business's own city. */
export function leadKeys(place: string, w: Pick<Workspace, "meta">): string[] {
  const k = place.trim() ? proposalKey(place, w) : w.meta?.city ? proposalKey(w.meta.region ? `${w.meta.city}, ${w.meta.region}` : w.meta.city, w) : null;
  return k ? [k] : [];
}
