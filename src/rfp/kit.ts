/* The proposal room's plain arithmetic: finding a quoted line on its page, every sentence of a request that obliges
   somebody, what a draft says without a source, and the marks a draft carries. No model, no network, no page: the server
   (supabase/functions/rfp) and the app (src/rfp/Room.tsx) both read it, and scripts/rfp-test.ts tests it. */

export type Kind = "deliver" | "submit" | "format" | "form" | "eligibility" | "score" | "date" | "contract" | "info";
export type Item = { id: number; n: number | null; letter: string; page: number; quote: string; say: string; kind: Kind; must: boolean; ours: boolean;
  met: "yes" | "no" | "unknown" | null; met_why: string | null; facts: number[]; answered: "yes" | "partly" | "no" | "form" | null; answered_why: string | null };
export type Fact = { id: number; kind: string; say: string; source: string; state: "proposed" | "confirmed" | "retired"; good_until: string | null; confirmed_by: string | null; confirmed_at: string | null };
export type Criterion = { name: string; points: number | null; pass_fail?: boolean; looks_for: string; page?: string };
export type Brief = { reading?: number; /** a contract to win, or only a question to the market */ nature?: "bid" | "inquiry"; title?: string; buyer?: string; number?: string; buying?: string; due?: string | null; due_words?: string; questions_due?: string | null; submit_how?: string; page_limit?: number | null; limit_words?: string;
  format?: string[]; criteria?: Criterion[]; order?: string[]; term?: string; budget?: string; clashes?: { what: string; where: string }[]; /** what the plan settled once, for every section to say the same way */ agreed?: string[]; found?: { sentences: number; ours: number; theirs: number; unplaced: number } };
export type Call = { verdict: "go" | "go_if" | "no_go"; why: string; by: { name: string; low: number; high: number; of: number; why: string; raise: string }[]; themes: { say: string; facts: number[]; criterion: string }[];
  stops: { item: number; why: string }[]; unknowns: number; partner?: string; ask_buyer: { q: string; page?: string }[]; late?: boolean };
export type PartReview = { pct: number; why: string; fix: string[]; unsupported: { sentence: string; why: string }[]; promises: string[]; before?: number };
export type Review = { by: { name: string; of: number | null; now: number; filled: number; why: string; raise: string }[]; now: number | null; filled: number | null; of: number | null; clashes: string[]; words: number; limit_words: number | null };
export type Part = { id: number; n: number; heading: string; plan: { kind?: string; message?: string; criteria?: string[]; facts?: number[]; note?: string }; items: number[]; words: number | null; body: string | null; state: string; review: PartReview | null; by_hand: boolean };

/* ------------------------------ words on a page ------------------------------ */

/** Letters and digits only, lower case: how a quote and a page are compared, so a line break, a curly quote, a hyphen at a
 *  line's end or a double space never hides a sentence that is there. */
export const squash = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** The page (from 1) a quote is really on: the page it was said to be on, else the pages beside it, else any; 0 when it is
 *  nowhere. A quote that runs over the page's end is found on the page it starts on. */
export function pageOfQuote(pages: string[], quote: string, said: number): number {
  const q = squash(quote); if (q.length < 8) return 0;
  const sq = cache(pages), on = (i: number) => i >= 0 && i < sq.length && (sq[i].includes(q) || (sq[i] + (sq[i + 1] ?? "")).includes(q) && !(sq[i + 1] ?? "").includes(q));
  for (const i of [said - 1, said - 2, said]) if (on(i)) return i + 1;
  for (let i = 0; i < sq.length; i++) if (on(i)) return i + 1;
  return 0;
}
const seen = new WeakMap<string[], string[]>();
const cache = (pages: string[]) => { let v = seen.get(pages); if (!v) seen.set(pages, v = pages.map(squash)); return v; };

/** A page's text as sentences: lines a page wrapped are joined, list items and headings stand alone. */
export function sentences(page: string): string[] {
  const lines = page.replace(/\r/g, "").replace(/(\p{L})-\n\s*(\p{Ll})/gu, "$1$2").split("\n").map(l => l.trim());
  const out: string[] = []; let cur = "";
  const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ""; };
  for (const l of lines) {
    if (!l) { push(); continue; }
    // a new item: a bullet, a number or a letter with its mark
    if (/^([•●▪◦○■□➢✓*–-]\s|\(?\d{1,2}[.)]\s|\(?[a-zA-Z][.)]\s|\(?[ivx]{1,4}[.)]\s|\d+(\.\d+)+\.?\s)/.test(l)) push();
    cur += (cur ? " " : "") + l;
  }
  push();
  return out.flatMap(p => p.split(/(?<=[.;:?!])\s+(?=[A-Z("“•])/)).map(s => s.replace(/\s+/g, " ").trim()).filter(s => s.length > 12);
}
/** The words that oblige somebody. Every sentence of a request that holds one is accounted for: a line of the checklist, or
 *  a contract term or duty of the buyer's, never dropped in silence. A line that only opens a list ("Proposals must include:")
 *  is its items', which the reader has. */
export const DUTY = /\b(shall|must|is required|are required|required to|will be required|mandatory|no later than|may not|shall not|not (?:to )?exceed|at a minimum|minimum of|failure to|will be (?:rejected|disqualified|deemed non-?responsive)|should (?:include|provide|describe|submit|address|demonstrate|be)|(?:please|proposers? (?:will|are to)|respondents? (?:will|are to)|offerors? (?:will|are to)) (?:provide|describe|include|submit|list|identify|explain|attach|state))\b/i;
export const duties = (page: string): string[] => sentences(page).filter(s => DUTY.test(s) && !/:$/.test(s) && !/\.{5,}|(\. ){5,}/.test(s));
/** A sentence is covered when a quote is inside it, or it is inside a quote, or they share most of a long run. */
export function covered(sentence: string, quotes: string[]): boolean {
  const s = squash(sentence);
  return quotes.some(q => { const k = squash(q); return k.length >= 8 && (s.includes(k) || k.includes(s) || (s.length > 60 && k.length > 60 && (s.includes(k.slice(0, 50)) || k.includes(s.slice(0, 50)) || s.includes(k.slice(-50))))); });
}

/** A request cut into readings: whole pages, a few at a time, never two documents in one. */
export type Slice = { letter: string; from: number; to: number };
export function slices(docs: { letter: string; pages: string[] }[], most = 20_000, pages = 8): Slice[] {
  const out: Slice[] = [];
  for (const d of docs) {
    let from = 1, len = 0;
    d.pages.forEach((p, i) => {
      if (i + 1 > from && (len + p.length > most || i + 1 - from >= pages)) { out.push({ letter: d.letter, from, to: i }); from = i + 1; len = 0; }
      len += p.length;
    });
    if (d.pages.length) out.push({ letter: d.letter, from, to: d.pages.length });
  }
  return out.filter(s => docs.find(d => d.letter === s.letter)!.pages.slice(s.from - 1, s.to).some(p => p.trim().length > 20));
}

/* ------------------------------ a draft and its marks ------------------------------ */

/** What only a person can fill in: [[NEED: two client references with a phone number]]. */
export const NEED = /\[\[NEED:\s*([\s\S]*?)\]\]/g;
/** A fact's mark at the end of the sentence it proves: [F12] or [F12, F14]. */
export const FACT = /\s*\[F\d+(?:\s*,\s*F?\d+)*\]/g;
export const needs = (body: string): string[] => [...body.matchAll(NEED)].map(m => m[1].replace(/\s+/g, " ").trim());
export const factsIn = (s: string): number[] => [...s.matchAll(FACT)].flatMap(m => [...m[0].matchAll(/\d+/g)].map(x => Number(x[0])));
/** The draft as the buyer reads it: no marks. */
export const clean = (body: string) => body.replace(FACT, "").replace(/[ \t]+([.,;])/g, "$1");
export const words = (s: string) => (clean(s).replace(NEED, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%$/-]*/gu) ?? []).length;
/** Words on one page of a proposal (11 point, single spaced, with headings and tables: a 4,500 word draft took 12.5 pages). */
export const PAGE_WORDS = 360;

/** The draft's sentences, each with the marks that belong to it. A table's row is one sentence. */
export function claims(body: string): string[] {
  // a gap's own words are never cut in two
  const held: string[] = [], t = body.replace(NEED, m => `\u0001${held.push(m) - 1}\u0002`);
  return t.split("\n").flatMap(l => /^\s*\|/.test(l) ? [l] : l.split(/(?<=[.!?](?:\s*\[F[\d,\sF]*\])?|\u0002)\s+(?=[A-Z“"\u0001*(])/)).map(s => s.replace(/\u0001(\d+)\u0002/g, (_, i) => held[Number(i)]).trim()).filter(Boolean);
}
const NUM = /[$€£]?\d[\d,]*(?:\.\d+)?%?/g;
const plainNum = (s: string) => s.replace(/[$€£,%]/g, "").replace(/\.0+$/, "").replace(/^0+(?=\d)/, "");
const numbers = (s: string) => new Set((s.match(NUM) ?? []).map(plainNum));
/** A figure with the word after it ("30 day", "3 reference"): a small number alone is on every request's pages somewhere, so
 *  it counts as the request's own only beside the same thing. Large ones, money and percents stand by themselves. */
const pairs = (s: string) => [...s.matchAll(/([$€£]?\d[\d,]*(?:\.\d+)?%?)(?:[)\s-]+([\p{L}]{2,}))?/gu)].map(m => ({ n: plainNum(m[1]), big: /[$€£%.]/.test(m[1]) || Number(plainNum(m[1])) >= 100, with: m[2] ? `${plainNum(m[1])} ${m[2].toLowerCase().replace(/(?:ies|es|s)$/, "").slice(0, 7)}` : "" }));
/** Words that claim a past or a standing. Each needs a confirmed fact behind it, whoever the sentence is about. */
export const STANDING = /\b(certified|accredited|licensed (?:to|in|attorney|broker|professional)|insured|bonded|award[- ]winning|awarded|years? of (?:\w+ )?experience|decades?|since (?:19|20)\d\d|track record|proven|industry[- ]leading|leading provider|trusted by|our (?:clients|customers)|(?:past|previous|prior|current|existing) (?:clients?|customers?|engagements?)|have (?:helped|served|delivered|completed|worked)|has (?:helped|served|delivered|completed|worked)|we (?:helped|served|delivered|completed|built|ran|won)|successfully|Fortune \d+|headquartered|founded|\d+ employees|staff of|team of \d+)\b/i;
/** A named standard: on a request's own terms anybody may say it, so it is a claim only when we say that we meet it. */
const STANDARD = /\b(ISO ?\d{4,5}|SOC ?[123]|FedRAMP|StateRAMP|HIPAA|PCI|WCAG|FISMA|NIST)\b/i, MEETS = /\b(compliant|complian[ct]\w*|certified|conforms?|authorized|attested|meets?|holds?|passed|have|has)\b/i;
const OURS = /\b(we|our|ours|us|placetta|odelia)\b/i;
/** What we'd do, a target, a guess or a condition: ours to say. */
const AHEAD = /\b(will|would|shall|propose[sd]?|proposal|plan(?:s|ned)? to|planned|aim|target(?:s|ed)?|estimated?|estimates|assum\w+|expect(?:s|ed)?|could|until launch|before launch|after signing|example|layout|sample)\b/i;
/** We don't have it: an honest line, and the best one there is when nothing is on file. */
const LACKS = /\b(?:have|has|hold|holds|is|are|do|does) (?:no|not|none)\b|\bnot yet\b|\bnothing on file\b/i;
/** Figures about how well something does: a claim whoever is named, unless it is a target. */
const RESULT = /\b(accura\w+|uptime|average[ds]?|success|error rate|satisfaction|faster|saved?|savings|reduc\w+|users|clients|customers|processed|handled)\b/i;
/** Labels and dates: a number there counts nothing. */
const LABELS = /\b(?:sections?|steps?|phase|task|weeks?|days?|months?|years?|items?|part|appendix|exhibit|attachments?|page|tier|priority|severity|level|client|reference|option|line|row|rfp|rfi|rfq|zip|no\.?|#)\s*[A-Z]?\d[\d.-]*(?:\s*(?:to|through|and|or|-|–|,)\s*[A-Z]?\d[\d.-]*)*/gi;
const DATES = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.? \d{1,2}(?:st|nd|rd|th)?(?:,? (?:19|20)\d\d)?\b|\b\d{1,2}:\d\d(?: ?[ap]\.?m\.?)?|\b(?:jan|feb|mar|apr|may|june?|july?|aug|sep|sept|oct|nov|dec)[a-z]* 20[2-9]\d\b/gi;
const STANDARDS = /\b(?:NIST|SP|FIPS|ISO|IEC|SOC|WCAG|PCI(?: DSS)?|CFR|USC|FAR|VA|Level)\s*(?:SP\s*)?\d[\d.-]*\w*/gi;
export type Loose = { sentence: string; why: string };
type Seen = { bad: Loose[]; ahead: string[] };
/** A draft's sentences weighed by rule. bad: what it says about us with nothing behind it (a past or a standing with no fact, a
 *  figure that is in no fact it cites and nowhere in the request, money nobody gave, a mark for a fact that isn't confirmed).
 *  ahead: the figures it puts forward as a plan, a date or a target, which are ours to offer and a person's to accept. With
 *  strict (the section on past work and people) a figure in a table or a bare line is a claim too: a made-up client is a row. */
export function weigh(body: string, facts: Map<number, string>, request: Set<string>, promises: string[] = [], strict = false): Seen {
  const bad: Loose[] = [], ahead: string[] = [], prom = promises.map(squash).filter(p => p.length > 10);
  for (const s of claims(body)) {
    const bare = s.replace(NEED, " "); if (!/[a-z]{3}/i.test(bare) || /^\s*#/.test(s) || /^\|?[\s:|-]+\|?$/.test(s)) continue;
    const ids = factsIn(bare), gone = ids.filter(i => !facts.has(i));
    if (gone.length) { bad.push({ sentence: s, why: `cites a fact that isn't confirmed (F${gone.join(", F")})` }); continue; }
    const text = bare.replace(FACT, ""), known = numbers(ids.map(i => facts.get(i)).join(" ")), k = squash(text), promised = prom.some(p => k.includes(p) || p.includes(k)), later = AHEAD.test(text), lacks = LACKS.test(text), row = /^\s*\|/.test(s);
    const theirs = /\b(?:the|your) (?:city|county|buyer|agency|department|state|university|government)\b/i.test(text) && !OURS.test(text);
    if (!ids.length && !lacks && !later && !theirs && (STANDING.test(text) || STANDARD.test(text) && MEETS.test(text) && OURS.test(text))) { bad.push({ sentence: s, why: "claims standing or a past with no fact behind it" }); continue; }
    const odd = pairs(text.replace(/^\s*(?:\d+[.)]|\|\s*(?:\d+[.)]?\s*(?=\|))?)\s*/, "").replace(DATES, " ").replace(STANDARDS, " ").replace(LABELS, " ")).filter(x => !known.has(x.n) && !(x.big && request.has(x.n)) && !(x.with && request.has(x.with)));
    if (!odd.length) continue;
    const money = /[$€£]\s?\d/.test(text) && odd.some(x => new RegExp(`[$€£]\\s?${x.n.replace(".", "\\.")}`).test(text.replace(/,/g, "")));
    const claim = money || ids.length > 0 && !later || !promised && !later && (OURS.test(text) || RESULT.test(text) || strict && (row || !/\b(?:need|asks?|requires?)\b/i.test(text)));
    if (claim) bad.push({ sentence: s, why: `says ${odd.slice(0, 3).map(x => (money ? "$" : "") + x.n).join(", ")} and nothing on file or in the request does` }); else ahead.push(s);
  }
  return { bad, ahead };
}
export const loose = (body: string, facts: Map<number, string>, request: Set<string>, promises: string[] = [], strict = false): Loose[] => weigh(body, facts, request, promises, strict).bad;
/** Is this sentence a statement of what we are or have done? What a marker calls unsupported is blanked only then. */
export const states = (s: string) => { const t = s.replace(NEED, " ").replace(FACT, ""); return !LACKS.test(t) && (STANDING.test(t) || !AHEAD.test(t)); };
/** Every figure the request itself holds: a draft may repeat those. */
export const requestNumbers = (pages: string[]) => new Set(pages.flatMap(p => pairs(p.replace(/(\p{L})-\n\s*(\p{Ll})/gu, "$1$2").replace(/\s+/g, " ")).flatMap(x => [x.n, x.with].filter(Boolean))));
/** What still has no source after the rewrite is not left standing: it becomes a gap a person closes or cuts. */
export function gap(body: string, bad: Loose[]): string {
  let out = body;
  for (const b of bad) {
    const s = b.sentence.trim(); if (!s || !out.includes(s)) continue;
    const said = clean(s.replace(NEED, "…")).replace(/^\s*(?:[-*]|\d+[.)])\s+/, "").replace(/[[\]|]/g, " ").replace(/\*\*/g, "").replace(/\s+/g, " ").trim(), lead = /^\s*(?:[-*]|\d+[.)])\s+/.exec(s)?.[0] ?? "";
    out = out.replace(s, () => /^\s*\|/.test(s) ? `| [[NEED: proof for this row, or cut it: “${s.replace(FACT, "").replace(NEED, "…").trim().replace(/^\||\|$/g, "").replace(/\s*\|\s*/g, ", ").trim().slice(0, 200)}”]] |${" |".repeat(Math.max(0, s.trim().replace(/^\||\|$/g, "").split("|").length - 1))}` : `${lead}[[NEED: proof for this, or cut it: “${said.slice(0, 220)}”]]`);
  }
  return out;
}

/* ------------------------------ files ------------------------------ */

/** The unzipper (fflate's unzipSync), handed in: the server and the app name the same package differently. */
export type Unzip = (bytes: Uint8Array, o: { filter: (f: { name: string; originalSize: number }) => boolean }) => Record<string, Uint8Array>;
const str8 = (b: Uint8Array) => new TextDecoder().decode(b);
const un = (x: string) => x.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, "&");
/** A Word file's pages, as Word last laid them out (its own page marks); a file without marks is cut by length. */
export function docxPages(bytes: Uint8Array, unzipSync: Unzip): string[] {
  const z = unzipSync(bytes, { filter: f => /^word\/document\.xml$/.test(f.name) && f.originalSize < 40_000_000 }), x = z["word/document.xml"];
  if (!x) throw new Error("no words");
  const t = un(str8(x).replace(/<w:del\b[\s\S]*?<\/w:del>/g, "").replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, "").replace(/<w:lastRenderedPageBreak\/>|<w:br w:type="page"\/>/g, "\f").replace(/<w:tab\/>/g, " ").replace(/<w:br\/>/g, "\n").replace(/<\/w:p>\s*<\/w:tc>/g, " | ").replace(/<\/w:p>|<\/w:tr>/g, "\n").replace(/<[^>]+>/g, ""));
  const pages = t.split("\f").map(p => p.replace(/[ \t]+/g, " ").replace(/ \| ?$/gm, "").replace(/\n{3,}/g, "\n\n").trim());
  return pages.length > 1 ? pages.filter((p, i) => p || i < pages.length - 1) : cut(pages[0] ?? "");
}
const cut = (t: string, n = 3200) => { const out: string[] = []; let cur = ""; for (const l of t.split("\n")) { if (cur && cur.length + l.length > n) { out.push(cur); cur = ""; } cur += (cur ? "\n" : "") + l; } if (cur.trim()) out.push(cur); return out; };
/** A workbook's sheets, a page each: a price sheet or a question list. */
export function xlsxPages(bytes: Uint8Array, unzipSync: Unzip): string[] {
  const z = unzipSync(bytes, { filter: f => /^xl\/(workbook\.xml|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(f.name) && f.originalSize < 40_000_000 });
  const read = (k: string) => (z[k] ? str8(z[k]) : ""), text = (x: string) => un([...x.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(m => m[1]).join(""));
  const shared = [...read("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => text(m[1])), names = [...read("xl/workbook.xml").matchAll(/<sheet [^>]*name="([^"]*)"/g)].map(m => un(m[1]));
  return Object.keys(z).filter(k => /sheet\d+\.xml$/.test(k)).sort((a, b) => Number(/(\d+)\.xml/.exec(a)![1]) - Number(/(\d+)\.xml/.exec(b)![1])).map((k, i) => `Sheet: ${names[i] ?? i + 1}\n` + [...read(k).matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r => [...r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(c => { const v = /<v>([\s\S]*?)<\/v>/.exec(c[2] ?? "")?.[1]; return /t="s"/.test(c[1]) ? shared[Number(v)] ?? "" : /t="inlineStr"/.test(c[1]) ? text(c[2] ?? "") : un(v ?? ""); }).filter(Boolean).join(" | ")).filter(Boolean).join("\n"));
}

/* ------------------------------ time ------------------------------ */

/** Whole days until a moment; negative when it has passed. */
export const daysTo = (iso: string | null | undefined, now = Date.now()) => { const t = iso ? Date.parse(iso) : NaN; return Number.isNaN(t) ? null : Math.floor((t - now) / 864e5); };
export const MOVING = new Set(["fetch", "read", "settle", "decide", "plan", "write", "check", "fix", "close"]);
