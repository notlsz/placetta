// The proposal room's engine: one step of one bid at a time (step), each short enough for one call of the function, each
// leaving everything it learned in the database, so a step that dies is simply taken again. The order:
//   fetch   a request given by link: its pages' words
//   read    every page, a few at a time: what the bidder must do, each with the buyer's own words found again on the page it
//           names; then every sentence that says shall or must and wasn't noted is put to a second reader (nothing drops in silence)
//   settle  dates, limits, scoring, order; repeats folded; the checklist numbered
//   decide  what a bidder must be against the confirmed facts, and bid or no bid. A no stops here until a person says go on
//   plan    the sections, in the buyer's order, sized by the buyer's points; every requirement given a place
//   write   each section, from confirmed facts only, gaps left open for a person
//   check   each section marked by a different model as the buyer would, and by rule for anything said without a source
//   fix     one rewrite for what lost points; then whatever still has no source is turned into a gap by the code
//   close   the whole draft scored against the buyer's sheet, now and with the gaps filled
// Cheap model for reading (Haiku), a middling one for judging (Sonnet), the strongest for writing and the bid decision (Opus).
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { covered, duties, FACT, gap, loose, NEED, needs, PAGE_WORDS, pageOfQuote, requestNumbers, slices, squash, states, weigh, words, type Brief, type Call, type Criterion, type Item, type Part, type PartReview, type Review } from "../../../src/rfp/kit.ts";
import * as P from "./prompts.ts";

export type Size = "small" | "mid" | "large";
export type Ask = (o: { stage: string; size: Size; system: string; user: string; tool: { name: string; description: string; input_schema: Record<string, unknown> }; max?: number; effort?: "low" | "medium" | "high" }) => Promise<Record<string, unknown>>;
export type Bid = { id: string; title: string; buyer: string | null; stage: string; resume: string | null; due_at: string | null; brief: Brief | null; call: Call | null; test: boolean; cost_usd: number; tries: number };
export type IO = { db: SupabaseClient; ask: Ask; fetchPages: (url: string, from: number, most: number) => Promise<{ pages: string[]; total: number }>; now: () => number };
type Doc = { id: number; letter: string; name: string; url: string | null; pages: string[]; page_count: number; blank: number[] };
/** Something a person must see and act on, in words for them. */
export class Halt extends Error {}

const arr = <T>(x: unknown): T[] => (Array.isArray(x) ? x as T[] : []);
const str = (x: unknown, n = 2000) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const must = async <T>(q: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> => { const { data, error } = await q; if (error) throw new Error(error.message); return data as T; };
const chunk = <T>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const iso = (x: unknown) => { const t = Date.parse(String(x ?? "")); return Number.isNaN(t) ? null : new Date(t).toISOString(); };

const docsOf = async (io: IO, bid: string) => (await must<Doc[]>(io.db.from("rfp_docs").select("*").eq("bid_id", bid).order("letter"))).map((d) => ({ ...d, pages: arr<string>(d.pages) }));
const itemsOf = async (io: IO, bid: string) => { const all: Item[] = []; for (let at = 0;; at += 1000) { const x = await must<Item[]>(io.db.from("rfp_items").select("*").eq("bid_id", bid).order("id").range(at, at + 999)); all.push(...x); if (x.length < 1000) return all; } };
const partsOf = (io: IO, bid: string) => must<Part[]>(io.db.from("rfp_parts").select("*").eq("bid_id", bid).order("n"));
/** The facts the writer may use: confirmed, and not past their date. */
export async function factsOf(io: IO) {
  const today = new Date(io.now()).toISOString().slice(0, 10);
  const rows = await must<{ id: number; kind: string; say: string; good_until: string | null }[]>(io.db.from("rfp_facts").select("id, kind, say, good_until").eq("state", "confirmed").order("kind").order("id"));
  return rows.filter((f) => !f.good_until || f.good_until >= today);
}
const factLines = (f: { id: number; kind: string; say: string }[]) => f.length ? f.map((x) => `[F${x.id}] (${x.kind}) ${x.say}`).join("\n") : "Nothing is on file. Every claim about Placetta is a gap.";
const moved = (io: IO, id: string, set: Record<string, unknown>) => must(io.db.from("rfp_bids").update({ ...set, moved_at: new Date(io.now()).toISOString() }).eq("id", id));

/** Pages read in one reading by link, and readings and sections in hand at once. */
const PAGES = 18, READS = 4, WRITES = 3;

/** One step. Answers with the stage the bid is now at. */
export async function step(io: IO, bid: Bid): Promise<string> {
  const go = async (stage: string, set: Record<string, unknown> = {}) => { await moved(io, bid.id, { stage, ...set }); return stage; };
  switch (bid.stage) {
    case "fetch": return go(await fetchStep(io, bid));
    case "read": { const more = await readStep(io, bid); return go(more ? "read" : "settle"); }
    case "settle": { await settleStep(io, bid); return go("decide"); }
    case "decide": {
      const call = await decideStep(io, bid);
      if (call.verdict === "no_go") return go("held", { resume: "plan", note: `I suggest not ${bid.brief?.nature === "inquiry" ? "answering" : "bidding"}. Draft it anyway if you know something the file doesn't.` });
      if (call.late && !bid.test) return go("held", { resume: "plan", note: "The deadline has passed. Draft it anyway if the buyer moved it." });
      return go("plan");
    }
    case "plan": { await planStep(io, bid); return go("write"); }
    case "write": { const more = await writeStep(io, bid); return go(more ? "write" : "check"); }
    case "check": { const more = await checkStep(io, bid); return go(more ? "check" : "fix"); }
    case "fix": { const more = await fixStep(io, bid); return go(more ? "fix" : "close"); }
    case "close": { await closeStep(io, bid); return go("ready", { resume: null, note: null }); }
  }
  return bid.stage;
}

async function fetchStep(io: IO, bid: Bid) {
  const docs = await docsOf(io, bid.id), next = docs.find((d) => d.url && (d.page_count === 0 || d.pages.length < d.page_count));
  if (!next) return "read";
  const got = await io.fetchPages(next.url!, next.pages.length, PAGES);
  const pages = [...next.pages, ...got.pages], blank = pages.flatMap((p, i) => p.trim().length < 20 ? [i + 1] : []);
  if (!got.total || !got.pages.length) throw new Halt(`I couldn't read any pages of ${next.name}. Download it and drop the file here instead.`);
  await must(io.db.from("rfp_docs").update({ pages, page_count: got.total, blank }).eq("id", next.id));
  return "fetch";
}

type Noted = { letter: string; page: number; quote: string; say: string; kind: string; must: boolean; ours: boolean };
async function readStep(io: IO, bid: Bid): Promise<boolean> {
  const docs = await docsOf(io, bid.id), all = slices(docs), at = bid.brief?.reading ?? 0, now = all.slice(at, at + READS);
  if (!all.length) throw new Halt("There are no words to read. If the file is a scan, drop the PDF itself so its pages can be looked at.");
  await Promise.all(now.map(async (sl) => {
    const doc = docs.find((d) => d.letter === sl.letter)!, pages = doc.pages.slice(sl.from - 1, sl.to);
    const shown = pages.map((p, i) => `=== ${doc.name}, page ${sl.from + i} ===\n${p}`).join("\n\n");
    const got = await io.ask({ stage: "read", size: "small", system: P.READ, user: `${shown}\n\nNote everything these pages ask for or say that a bidder needs.`, tool: P.readTool, max: 16_000 });
    const noted: Noted[] = [];
    for (const x of arr<Record<string, unknown>>(got.items)) {
      const quote = str(x.quote, 900), page = pageOfQuote(doc.pages, quote, Number(x.page) || sl.from);
      if (!page || !str(x.say)) continue;   // words that aren't on any page were never the buyer's
      noted.push({ letter: sl.letter, page, quote, say: str(x.say, 600), kind: KINDS.has(String(x.kind)) ? String(x.kind) : "info", must: x.must === true, ours: x.ours !== false });
    }
    // every sentence that obliges somebody and is in no quote: a second reader says what it is
    const left = pages.flatMap((p, i) => duties(p).filter((d) => !covered(d, noted.map((n) => n.quote))).map((d) => ({ page: sl.from + i, d })));
    for (const some of chunk(left, 40)) {
      const r = await io.ask({ stage: "read", size: "small", system: P.LEFT, tool: P.leftTool, max: 8000,
        user: `Entries already noted from these pages:\n${noted.map((n) => `- (p. ${n.page}) ${n.say}`).join("\n") || "none"}\n\nSentences:\n${some.map((x, k) => `${k + 1}. (p. ${x.page}) ${x.d.slice(0, 700)}`).join("\n")}` });
      const took = new Set<number>();
      for (const x of arr<Record<string, unknown>>(r.items)) { const k = Number(x.sentence) - 1, was = some[k]; if (!was || took.has(k) || !str(x.say)) continue; took.add(k); noted.push({ letter: sl.letter, page: was.page, quote: was.d.slice(0, 900), say: str(x.say, 600), kind: KINDS.has(String(x.kind)) ? String(x.kind) : "deliver", must: x.must !== false, ours: true }); }
      const none = new Set(arr<number>(r.none).map((n) => Number(n) - 1));
      // sorted out, or never mentioned: kept as what it is, so the count adds up and a person can look
      some.forEach((x, k) => { if (!took.has(k)) noted.push({ letter: sl.letter, page: x.page, quote: x.d.slice(0, 900), say: x.d.slice(0, 600), kind: none.has(k) ? "contract" : "info", must: false, ours: false }); });
    }
    await must(io.db.from("rfp_items").delete().eq("bid_id", bid.id).eq("letter", sl.letter).gte("page", sl.from).lte("page", sl.to));
    for (const some of chunk(noted.map((n) => ({ ...n, bid_id: bid.id })), 200)) await must(io.db.from("rfp_items").insert(some));
  }));
  await must(io.db.from("rfp_bids").update({ brief: { ...(bid.brief ?? {}), reading: at + now.length } }).eq("id", bid.id));
  return at + now.length < all.length;
}
const KINDS = new Set(["deliver", "submit", "format", "form", "eligibility", "score", "date", "contract", "info"]);

async function settleStep(io: IO, bid: Bid) {
  const docs = await docsOf(io, bid.id), items = await itemsOf(io, bid.id), told = items.filter((x) => x.ours || ["score", "date", "format", "info"].includes(x.kind));
  if (!told.length) throw new Halt("I read every page and found nothing a bidder is asked to do. Is this the request itself?");
  const line = (x: Item, k: number) => `${k + 1}. [${x.letter} p. ${x.page}] (${x.kind}${x.must ? ", must" : ""}${x.ours ? "" : ", not the bidder's"}) ${x.say}${["score", "date", "format", "submit"].includes(x.kind) ? ` «${x.quote.slice(0, 260)}»` : ""}`;
  const r = await io.ask({ stage: "settle", size: "mid", system: P.SETTLE, tool: P.settleTool, max: 16_000, effort: "medium",
    user: `Documents:\n${docs.map((d) => `${d.letter}: ${d.name}, ${d.page_count} pages`).join("\n")}\n\nThe first page of ${docs[0].name}:\n${docs[0].pages.find((p) => p.trim().length > 60)?.slice(0, 2500) ?? ""}\n\nNotes:\n${told.map(line).join("\n")}` });
  const drop = new Set<number>(), off = new Set(arr<number>(r.wrong).map((n) => told[Number(n) - 1]?.id).filter(Boolean) as number[]), must2 = new Set<number>();
  for (const g of arr<number[]>(r.repeats)) {
    const ids = arr<number>(g).map((n) => told[Number(n) - 1]).filter(Boolean); if (ids.length < 2) continue;
    if (ids.some((x) => x.must)) must2.add(ids[0].id);
    ids.slice(1).forEach((x) => { if (x.id !== ids[0].id) drop.add(x.id); });
  }
  if (off.size) for (const some of chunk([...off], 100)) await must(io.db.from("rfp_items").update({ ours: false }).in("id", some));
  if (must2.size) await must(io.db.from("rfp_items").update({ must: true }).in("id", [...must2]));
  for (const some of chunk([...drop], 100)) await must(io.db.from("rfp_items").delete().in("id", some));
  // the checklist: numbered in the request's own order
  const kept = items.filter((x) => !drop.has(x.id) && !off.has(x.id) && x.ours && !["score", "info", "contract"].includes(x.kind)).sort((a, b) => a.letter.localeCompare(b.letter) || a.page - b.page || a.id - b.id);
  await must(io.db.from("rfp_items").update({ n: null }).eq("bid_id", bid.id));
  for (const some of chunk(kept.map((x, k) => ({ x, n: k + 1 })), 25)) await Promise.all(some.map(({ x, n }) => must(io.db.from("rfp_items").update({ n }).eq("id", x.id))));
  const sentences = docs.reduce((n, d) => n + d.pages.reduce((m, p) => m + duties(p).length, 0), 0), theirs = items.filter((x) => !x.ours || off.has(x.id)).length;
  const criteria = arr<Record<string, unknown>>(r.criteria).map((c): Criterion => ({ name: str(c.name, 200), points: typeof c.points === "number" && c.points >= 0 ? c.points : null, ...(c.pass_fail === true ? { pass_fail: true } : {}), looks_for: str(c.looks_for, 700), page: str(c.page, 30) })).filter((c) => c.name);
  const brief: Brief = { nature: r.nature === "inquiry" ? "inquiry" : "bid", title: str(r.title, 160) || bid.title, buyer: str(r.buyer, 160), number: str(r.number, 60), buying: str(r.buying, 700), due: iso(r.due), due_words: str(r.due_words, 160), questions_due: iso(r.questions_due), submit_how: str(r.submit_how, 500), page_limit: typeof r.page_limit === "number" && r.page_limit > 0 ? r.page_limit : null, limit_words: str(r.limit_words, 300),
    format: arr<string>(r.format).map((x) => str(x, 200)).slice(0, 20), criteria, order: arr<string>(r.order).map((x) => str(x, 160)).filter(Boolean).slice(0, 30), term: str(r.term, 300), budget: str(r.budget, 300), clashes: arr<{ what: string; where: string }>(r.clashes).map((c) => ({ what: str(c.what, 400), where: str(c.where, 120) })).slice(0, 20), found: { sentences, ours: kept.length, theirs, unplaced: 0 } };
  await must(io.db.from("rfp_bids").update({ brief, title: brief.title, buyer: brief.buyer || null, due_at: brief.due }).eq("id", bid.id));
  bid.brief = brief;
}

const shape = (b: Brief) => [`Request: ${b.title}${b.number ? ` (${b.number})` : ""}`, `Buyer: ${b.buyer}`, `Buying: ${b.buying}`, `Kind: ${b.nature === "inquiry" ? "an inquiry (nothing is awarded from the answers)" : "a contract to win"}`, b.due_words ? `Due: ${b.due_words}` : "", b.questions_due ? `Questions to the buyer by: ${b.questions_due}` : "", b.term ? `Contract: ${b.term}` : "", b.budget ? `Budget: ${b.budget}` : "", b.limit_words ? `Limit: ${b.limit_words}` : "", b.format?.length ? `Format: ${b.format.join("; ")}` : "", b.order?.length ? `Sections required, in order: ${b.order.join(" | ")}` : "",
  `Scoring:\n${(b.criteria ?? []).map((c) => `- ${c.name}${c.pass_fail ? " (pass or fail)" : c.points != null ? ` (${c.points} points)` : ""}: ${c.looks_for}`).join("\n") || "none given"}`].filter(Boolean).join("\n");
const asked = (x: Item) => `${x.n}. (${x.kind}${x.must ? ", must" : ""}; ${x.letter} p. ${x.page}) ${x.say}`;

export async function decideStep(io: IO, bid: Bid): Promise<Call> {
  const brief = bid.brief!, items = (await itemsOf(io, bid.id)).filter((x) => x.n), facts = await factsOf(io), gates = items.filter((x) => x.kind === "eligibility"), byN = new Map(items.map((x) => [x.n!, x])), ok = new Set(facts.map((f) => f.id));
  const r = await io.ask({ stage: "decide", size: "large", system: P.DECIDE, tool: P.decideTool, max: 12_000, effort: "medium",
    user: `Today is ${new Date(io.now()).toISOString().slice(0, 10)}.\n\n${shape(brief)}\n\nWhat the request says two ways:\n${brief.clashes?.map((c) => `- ${c.what} (${c.where})`).join("\n") || "nothing found"}\n\nWhat a bidder must be or have:\n${gates.map(asked).join("\n") || "nothing stated"}\n\nThe work and what the proposal must hold:\n${items.filter((x) => x.kind !== "eligibility" && x.kind !== "date" && x.kind !== "format").slice(0, 160).map(asked).join("\n")}\n\nConfirmed facts about Placetta:\n${factLines(facts)}` });
  const stops: Call["stops"] = []; let unknowns = 0;
  await must(io.db.from("rfp_items").update({ met: null, met_why: null, facts: [] }).eq("bid_id", bid.id));
  for (const g of arr<Record<string, unknown>>(r.gates)) {
    const x = byN.get(Number(g.item)); if (!x) continue;
    const proof = arr<number>(g.facts).map(Number).filter((f) => ok.has(f)); let met = ["yes", "no", "unknown"].includes(String(g.met)) ? String(g.met) : "unknown";
    if (met === "yes" && !proof.length && x.kind === "eligibility") met = "unknown";   // a yes stands on a fact
    if (met === "no" && (g.knocks_out === true || x.must)) stops.push({ item: x.n!, why: str(g.why, 300) });
    if (met === "unknown") unknowns++;
    await must(io.db.from("rfp_items").update({ met, met_why: str(g.why, 300), facts: proof }).eq("id", x.id));
  }
  for (const x of gates.filter((g) => !arr<Record<string, unknown>>(r.gates).some((y) => Number(y.item) === g.n))) { unknowns++; await must(io.db.from("rfp_items").update({ met: "unknown", met_why: "Nobody has checked this yet." }).eq("id", x.id)); }
  let verdict = ["go", "go_if", "no_go"].includes(String(r.verdict)) ? r.verdict as Call["verdict"] : "go_if";
  // the rule, not the model's mood: a gate that fails is never a go, and an open one is a go only once it's settled
  if (stops.length && verdict === "go") verdict = "go_if"; if (unknowns && verdict === "go") verdict = "go_if";
  const n = (v: unknown, hi: number) => Math.max(0, Math.min(hi, Number(v) || 0));
  const call: Call = { verdict, why: str(r.why, 600), stops, unknowns, by: arr<Record<string, unknown>>(r.by).map((c) => { const of = Math.max(0, Number(c.of) || 0), low = n(c.low, of), high = Math.max(low, n(c.high, of)); return { name: str(c.name, 200), of, low, high, why: str(c.why, 400), raise: str(c.raise, 400) }; }),
    themes: arr<Record<string, unknown>>(r.themes).map((t) => ({ say: str(t.say, 400), facts: arr<number>(t.facts).map(Number).filter((f) => ok.has(f)), criterion: str(t.criterion, 200) })).filter((t) => t.facts.length).slice(0, 4), partner: str(r.partner, 400), ask_buyer: arr<Record<string, unknown>>(r.ask_buyer).map((q) => ({ q: str(q.q, 500), page: str(q.page, 30) })).slice(0, 10), ...(brief.due && Date.parse(brief.due) < io.now() ? { late: true } : {}) };
  await must(io.db.from("rfp_bids").update({ call }).eq("id", bid.id));
  bid.call = call;
  return call;
}

/** The words the whole answer may take: inside the buyer's page limit with room to spare, else by how much is asked. */
export const room = (brief: Brief, items: number) => brief.page_limit ? Math.round(brief.page_limit * PAGE_WORDS * 0.9) : Math.max(2200, Math.min(7500, 1200 + items * 55));

async function planStep(io: IO, bid: Bid) {
  const brief = bid.brief!, items = (await itemsOf(io, bid.id)).filter((x) => x.n && x.kind !== "date" && x.kind !== "format"), facts = await factsOf(io), total = room(brief, items.length), byN = new Map(items.map((x) => [x.n!, x]));
  const r = await io.ask({ stage: "plan", size: "mid", system: P.PLAN, tool: P.planTool, max: 14_000, effort: "medium",
    user: `${shape(brief)}\n\nTotal words for everything: ${total}\n\nWhy this buyer should pick us:\n${bid.call?.themes.map((t) => `- ${t.say} (${t.facts.map((f) => "F" + f).join(", ")}; for ${t.criterion})`).join("\n") || "- nothing on file proves an edge"}\n\nRequirements, each to be given a place:\n${items.map(asked).join("\n")}\n\nConfirmed facts:\n${factLines(facts)}` });
  const ok = new Set(facts.map((f) => f.id)), placed = new Set<number>(), agreed = arr<string>(r.agreed).map((x) => str(x, 400)).filter(Boolean).slice(0, 14);
  const parts = arr<Record<string, unknown>>(r.parts).slice(0, 18).map((p) => {
    const mine = arr<number>(p.items).map(Number).filter((n) => byN.has(n) && !placed.has(n)); mine.forEach((n) => placed.add(n));
    return { heading: str(p.heading, 200) || "Section", words: Math.max(60, Math.min(3000, Number(p.words) || 300)), items: mine, plan: { kind: str(p.kind, 20) || "answer", message: str(p.message, 500), criteria: arr<string>(p.criteria).map((c) => str(c, 200)), facts: arr<number>(p.facts).map(Number).filter((f) => ok.has(f)), note: str(p.note, 1600) } };
  });
  if (!parts.length) throw new Error("no outline came back");
  // none is lost: one the outline forgot goes with the section that holds its neighbours, a form with the forms
  const lost = items.filter((x) => !placed.has(x.n!)).map((x) => x.n!);
  for (const n of lost) {
    const x = byN.get(n)!, forms = x.kind === "form" ? parts.find((p) => p.plan.kind === "forms") : undefined;
    const near = parts.filter((p) => p.items.length).map((p) => ({ p, d: Math.min(...p.items.map((m) => Math.abs(m - n))) })).sort((a, b) => a.d - b.d)[0]?.p;
    (forms ?? near ?? parts[parts.length - 1]).items.push(n);
  }
  const sum = parts.reduce((n, p) => n + p.words, 0), k = sum > total ? total / sum : 1;
  await must(io.db.from("rfp_parts").delete().eq("bid_id", bid.id));
  await must(io.db.from("rfp_parts").insert(parts.map((p, n) => ({ bid_id: bid.id, n: n + 1, heading: p.heading, plan: p.plan, items: p.items.map((m) => byN.get(m)!.id), words: Math.round(p.words * k) }))));
  await must(io.db.from("rfp_bids").update({ brief: { ...brief, agreed, found: { ...(brief.found ?? { sentences: 0, ours: 0, theirs: 0 }), unplaced: lost.length } } }).eq("id", bid.id));
}

/** What every writer and marker of a bid is given, the same words each time (so it is read from the cache). */
async function common(io: IO, bid: Bid, parts: Part[]) {
  const facts = await factsOf(io), docs = await docsOf(io, bid.id), items = await itemsOf(io, bid.id), byId = new Map(items.map((x) => [x.id, x]));
  const about = `${shape(bid.brief!)}\n\nWhy this buyer should pick us:\n${bid.call?.themes.map((t) => `- ${t.say} (${t.facts.map((f) => "F" + f).join(", ")})`).join("\n") || "- nothing on file proves an edge; win on understanding the work and on a clear, specific plan"}\n\nConfirmed facts about Placetta (all that may be said of it):\n${factLines(facts)}\n\nWhat every section says the same way:\n${bid.brief!.agreed?.map((x) => `- ${x}`).join("\n") || "- nothing was settled"}\n\nThe proposal's sections:\n${parts.map((p) => `${p.n}. ${p.heading}: ${p.plan.message ?? ""}`).join("\n")}`;
  return { facts: new Map(facts.map((f) => [f.id, f.say])), docs, byId, about, request: requestNumbers(docs.flatMap((d) => d.pages)) };
}
type Common = Awaited<ReturnType<typeof common>>;
/** The request's own pages behind a section's requirements: what the writer answers to, not a summary of it. */
function source(c: Common, items: Item[], most = 26_000) {
  const count = new Map<string, number>(); items.forEach((x) => { const k = `${x.letter}:${x.page}`; count.set(k, (count.get(k) ?? 0) + 1); });
  let left = most; const out: string[] = [];
  for (const [k] of [...count].sort((a, b) => b[1] - a[1])) { const [l, p] = k.split(":"), t = c.docs.find((d) => d.letter === l)?.pages[Number(p) - 1] ?? ""; if (t.length > left) continue; left -= t.length; out.push(`--- ${l} page ${p} ---\n${t}`); }
  return out.join("\n\n");
}
const mine = (c: Common, p: Part) => p.items.map((id) => c.byId.get(id)).filter((x): x is Item => !!x);
const brief2 = (c: Common, p: Part) => `Section ${p.n}: ${p.heading} (${p.plan.kind ?? "answer"})\nThe scorer should remember: ${p.plan.message ?? ""}\nScored under: ${p.plan.criteria?.join("; ") || "no criterion of its own"}\nAbout ${p.words ?? 300} words.\nFacts picked for it: ${p.plan.facts?.map((f) => "F" + f).join(", ") || "none"}\n${p.plan.note ? `Note: ${p.plan.note}\n` : ""}\nRequirements it answers:\n${mine(c, p).map((x) => `${asked(x)}\n   «${x.quote.slice(0, 500)}»`).join("\n") || "none of its own"}`;

async function save(io: IO, bid: Bid, c: Common, p: Part, r: Record<string, unknown>, state: string) {
  const body = tidy(String(r.body ?? "")); if (words(body) < 15 && !needs(body).length) throw new Error(`section ${p.n} came back empty`);
  const promises = arr<string>(r.promises).map((x) => str(x, 500)).filter((x) => x && squash(body).includes(squash(x)));
  await must(io.db.from("rfp_parts").update({ body, state, review: { ...(p.review ?? { pct: 0, why: "", fix: [], unsupported: [] }), promises }, moved_at: new Date(io.now()).toISOString() }).eq("id", p.id));
}
/** The section as written, without a title of its own, and with the marks it may carry in the one form the code reads. */
const tidy = (b: string) => b.replace(/\r/g, "").replace(/^\s*#{1,2} .*\n+/, "").replace(/\[+\s*NEED:([^\]]*)\]+/g, (_, x) => `[[NEED:${x}]]`).replace(/ ?— ?/g, ", ").replace(/\n{3,}/g, "\n\n").trim();

async function writeStep(io: IO, bid: Bid): Promise<boolean> {
  const parts = await partsOf(io, bid.id), todo = parts.filter((p) => p.state === "planned"), now = todo.slice(0, WRITES), c = await common(io, bid, parts);
  await Promise.all(now.map(async (p) => {
    const r = await io.ask({ stage: "write", size: "large", system: `${P.WRITE}\n\n${c.about}`, tool: P.writeTool, max: 9000, effort: "medium", user: `${brief2(c, p)}\n\nThe request's own pages behind these requirements:\n${source(c, mine(c, p))}\n\nWrite section ${p.n}.` });
    await save(io, bid, c, p, r, "written");
  }));
  return todo.length > now.length;
}

/** One section marked: by a model that didn't write it, and by rule. */
async function mark(io: IO, c: Common, p: Part): Promise<PartReview> {
  const its = mine(c, p), byN = new Map(its.map((x) => [x.n!, x]));
  const r = await io.ask({ stage: "check", size: "mid", system: `${P.CHECK}\n\n${c.about}`, tool: P.checkTool, max: 8000, effort: "medium", user: `${brief2(c, p)}\n\nThe section as it stands:\n${p.body}` });
  const body = p.body ?? "", k = squash(body.replace(FACT, "")), promises = p.review?.promises ?? [];
  const said = arr<Record<string, unknown>>(r.unsupported).map((u) => ({ sentence: String(u.sentence ?? "").trim(), why: str(u.why, 300) })).filter((u) => u.sentence && k.includes(squash(u.sentence.replace(FACT, ""))) && states(u.sentence));
  const byRule = loose(body, c.facts, c.request, promises, p.plan.kind === "people"), unsupported = [...byRule, ...said.filter((u) => !byRule.some((b) => squash(b.sentence).includes(squash(u.sentence)) || squash(u.sentence).includes(squash(b.sentence))))];
  for (const x of arr<Record<string, unknown>>(r.items)) { const it = byN.get(Number(x.item)); if (it && ["yes", "partly", "no", "form"].includes(String(x.answered))) { byN.delete(it.n!); await must(io.db.from("rfp_items").update({ answered: x.answered, answered_why: str(x.why, 300) || null }).eq("id", it.id)); } }
  for (const it of byN.values()) await must(io.db.from("rfp_items").update({ answered: "no", answered_why: "The marker didn't find it." }).eq("id", it.id));
  return { pct: Math.max(0, Math.min(100, Math.round(Number(r.pct) || 0))), why: str(r.why, 500), fix: arr<string>(r.fix).map((x) => str(x, 400)).slice(0, 5), unsupported, promises };
}
async function checkStep(io: IO, bid: Bid): Promise<boolean> {
  const parts = await partsOf(io, bid.id), todo = parts.filter((p) => p.state === "written"), now = todo.slice(0, WRITES + 1), c = await common(io, bid, parts);
  await Promise.all(now.map(async (p) => { const review = await mark(io, c, p); await must(io.db.from("rfp_parts").update({ review, state: "checked" }).eq("id", p.id)); }));
  return todo.length > now.length;
}

/** The sentence as it stands in the draft, for one a marker copied without its marks. */
const asWritten = (body: string, sentence: string) => { if (body.includes(sentence)) return sentence; const k = squash(sentence.replace(FACT, "")); for (const l of body.split("\n")) for (const x of [l, ...l.split(/(?<=[.!?])\s+/)]) if (squash(x.replace(FACT, "")) === k) return x; return sentence; };
async function fixStep(io: IO, bid: Bid): Promise<boolean> {
  const parts = await partsOf(io, bid.id), todo = parts.filter((p) => p.state === "checked"), now = todo.slice(0, WRITES), c = await common(io, bid, parts);
  await Promise.all(now.map(async (p) => {
    const its = mine(c, p), was = p.review!, open = its.filter((x) => x.answered === "no" || x.answered === "partly");
    let body = p.body ?? "", review = was;
    if (was.unsupported.length || open.length || was.pct < 85 || p.plan.kind === "asked") {
      const r = await io.ask({ stage: "fix", size: "large", system: `${P.FIX}\n\n${c.about}`, tool: P.writeTool, max: 9000, effort: "medium",
        user: `${brief2(c, p)}\n\nThe request's own pages behind these requirements:\n${source(c, its, 18_000)}\n\nThe section as it stands${p.by_hand ? " (a person has edited it by hand)" : ""}:\n${body}\n\nThe marks:\n- Score: ${was.pct} of 100. ${was.why}\n${open.map((x) => `- Requirement ${x.n} is ${x.answered === "no" ? "not answered" : "only partly answered"}: ${x.answered_why ?? ""}`).join("\n")}\n${was.unsupported.map((u) => `- No source: "${u.sentence}" (${u.why})`).join("\n")}\n${was.fix.map((f) => `- ${f}`).join("\n")}\n\nIt has ${words(body)} words and may take ${p.words ?? 300}. Rewrite section ${p.n}.` });
      const next: Part = { ...p, body: tidy(String(r.body ?? "")), review: { ...was, promises: arr<string>(r.promises).map((x) => str(x, 500)) } };
      if (words(next.body!) > 15 || needs(next.body!).length) {
        const again = await mark(io, c, next);
        // the rewrite stands unless it is plainly worse
        if (again.pct >= was.pct - 5 || again.unsupported.length < was.unsupported.length) { body = next.body!; review = { ...again, before: was.pct }; }
        else await mark(io, c, p);
      }
    }
    // what still has no source doesn't stay standing: the code makes it a gap, whatever any model thinks of it
    const bad = review.unsupported.map((u) => ({ ...u, sentence: asWritten(body, u.sentence) }));
    body = gap(body, bad); const rest = weigh(body, c.facts, c.request, review.promises, p.plan.kind === "people"); if (rest.bad.length) body = gap(body, rest.bad);
    // every figure it puts forward for us goes on the list a person accepts, whether the writer called it a promise or not
    const offered = [...new Set([...review.promises, ...rest.ahead.map((x) => x.replace(FACT, "").replace(NEED, "").replace(/^\s*\||\|\s*$/g, "").replace(/\s*\|\s*/g, ", ").replace(/^\s*[-*]\s+/, "").replace(/\s+/g, " ").trim())])];
    await must(io.db.from("rfp_parts").update({ body, review: { ...review, promises: offered.filter((x) => squash(body).includes(squash(x))) }, state: "done", moved_at: new Date(io.now()).toISOString() }).eq("id", p.id));
  }));
  return todo.length > now.length;
}

async function closeStep(io: IO, bid: Bid) {
  const parts = await partsOf(io, bid.id), brief = bid.brief!, criteria = (brief.criteria ?? []).filter((c) => !c.pass_fail);
  const r = await io.ask({ stage: "close", size: "mid", system: P.CLOSE, tool: P.closeTool, max: 9000, effort: "high", user: `${shape(brief)}\n${criteria.length ? "" : "\nNo criteria are published: score under Understanding, Approach, Experience, People, Price, 20 points each.\n"}\nThe proposal:\n\n${parts.map((p) => `# ${p.n}. ${p.heading}\n${(p.body ?? "").replace(FACT, "")}`).join("\n\n")}` });
  const by = arr<Record<string, unknown>>(r.by).filter((x) => !(brief.criteria ?? []).some((y) => y.pass_fail && squash(y.name) === squash(String(x.name)))).filter((x, _, all) => !criteria.length || !all.some((y) => criteria.some((c) => squash(c.name) === squash(String(y.name)))) || criteria.some((c) => squash(c.name) === squash(String(x.name)))).map((x) => { const c = criteria.find((y) => squash(y.name) === squash(String(x.name))), of = c?.points ?? (typeof x.of === "number" && x.of > 0 ? x.of : null), cap = of ?? 100, now = Math.max(0, Math.min(cap, Number(x.now) || 0)); return { name: str(x.name, 200), of, now, filled: Math.max(now, Math.min(cap, Number(x.filled) || 0)), why: str(x.why, 500), raise: str(x.raise, 500) }; });
  const known = by.length > 0 && by.every((x) => x.of != null), sum = (f: (x: typeof by[number]) => number) => Math.round(by.reduce((n, x) => n + f(x), 0) * 10) / 10;
  const review: Review = { by, now: known ? sum((x) => x.now) : null, filled: known ? sum((x) => x.filled) : null, of: known ? sum((x) => x.of!) : null, clashes: arr<string>(r.clashes).map((x) => str(x, 400)).slice(0, 12), words: parts.reduce((n, p) => n + words(p.body ?? ""), 0), limit_words: brief.page_limit ? brief.page_limit * PAGE_WORDS : null };
  await must(io.db.from("rfp_bids").update({ review }).eq("id", bid.id));
}

/** What a document says about Placetta, each to be confirmed by a person before it counts. */
export async function readFacts(io: IO, name: string, text: string) {
  const r = await io.ask({ stage: "facts", size: "mid", system: P.FACTS, tool: P.factsTool, max: 10_000, effort: "low", user: `Document: ${name}\n\n${text.slice(0, 120_000)}` });
  const all = squash(text);
  return arr<Record<string, unknown>>(r.facts).map((f) => ({ kind: String(f.kind), say: str(f.say, 1000), where: str(f.where, 400) })).filter((f) => f.say.length > 5 && squash(f.where).length >= 8 && all.includes(squash(f.where)));
}
