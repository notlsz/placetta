/* What fill_document hands Odelia for an agency PDF Placetta has no map for: every box read (./meaning.ts), answered from
   the business's profile and its earlier filings, and sorted into what she writes now, what she asks the owner to
   confirm in one question, and what she asks (./draft.ts). It starts from what earlier copies taught (./formMold.ts): this
   same form's template, the last edition's where the agency has a new one, and what a box's words held on other forms.
   The learned reader (./learned.json, 100 KB) loads only here. On Odelia's server this runs in the forms function
   (src/server/newform-entry.ts), which agent-run asks (svc.formRoom), so agent-run carries none of it. */

import type { Spot } from "../docFill";
import type { Workspace } from "../model";
import type { BoxSeen, Model } from "./meaning";
import { CONCEPTS, phraseOf, type Concept } from "./meaning";
export { formPrint } from "./formPrint";
import { answersOnFile, asksOf, checkDraft, draftForm, type Drafted } from "./draft";
import { readable, readPrompt, readsOf } from "./boxReader";
import { carry, moldOf, overlay, phraseKey, pour, withWords, type Boxed, type Mold, type Phrases } from "./formMold";

let model: Model | null | undefined;
const isModel = (m: unknown): m is Model => !!m && typeof m === "object" && !!(m as Model).classes && typeof (m as Model).vocab === "number";
/** The learned reader. Without it nothing is written without the owner's yes: every box she reads is put to confirm. */
async function learned(): Promise<Model | null> {
  if (model) return model;
  try { const m = ((await import("./learned.json")) as unknown as { default: unknown }).default; model = isModel(m) ? m : null; } catch { model = null; }
  return model;
}

/** A listed PDF box as the reader sees it; read: the label printed beside it, as the model read it off the page (or as an
    earlier copy of the form had it). fill_document puts that label on the box it lists, so the two are often the same
    words: it is still the page's (Dec 26: compared with the listed label and dropped as a repeat, it never reached the
    reader, and on Odelia's server every box named by a code went unread). */
export const seen = (sp: Spot, read?: string, heading?: string): BoxSeen => ({
  name: sp.where, tip: sp.tip, printed: read || (sp.where.startsWith("@") ? sp.label : undefined), heading: heading || undefined,
  kind: sp.kind === "check" ? "check" : sp.kind === "choice" ? "choice" : "box",
  options: sp.options, page: sp.page ? sp.page - 1 : undefined, at: sp.at, max: sp.max,
});
/** The boxes in reading order: page, then top to bottom, then left to right (a box's neighbours are read with it). */
export const inOrder = (spots: Spot[]) => spots.filter(sp => sp.kind === "box" || sp.kind === "check" || sp.kind === "choice")
  .sort((a, b) => ((a.page ?? 0) - (b.page ?? 0)) || (a.at && b.at ? (Math.abs(a.at[3] - b.at[3]) > 4 ? b.at[3] - a.at[3] : a.at[0] - b.at[0]) : 0));
type Book = Pick<Workspace, "facts" | "apps">;
const onFileOf = (w: Book) => answersOnFile(w.facts, w.apps.map(a => ({ name: a.name, status: a.status, fields: a.fields })));

/** What earlier copies taught (form_molds, form_phrases): this same form's template and on how many copies, the templates
    of forms with the same boxes or address (an older edition is one of them), and what its boxes' words held elsewhere. */
export type Taught = { mold?: Mold | null; copies?: number; olds?: { name: string; copies?: number; boxes: Mold }[]; phrases?: Phrases;
  /** what a model said each box asks for, as it answered readerSheet's question (./boxReader.ts) */
  said?: unknown };
/** A business's earlier answer to a question in the same words, on any of its filings: "Number of parking spaces". */
function saidBefore(w: Book): Map<string, { value: string; from: { en: string; zh: string } } | null> {
  const out = new Map<string, { value: string; from: { en: string; zh: string } } | null>();
  for (const a of w.apps) for (const f of a.fields) {
    const label = f.label.en.replace(/^line\s+\S+:\s*/i, ""), k = phraseKey(label), v = (f.value ?? "").trim(); if (!k || k.split(" ").length < 2 || !v || /^(tbd|unknown|n\/?a|none|-|—)$/i.test(v)) continue;
    const had = out.get(k); if (had && had.value.toLowerCase() !== v.toLowerCase()) out.set(k, null); else if (had === undefined) out.set(k, { value: v, from: { en: `Your ${a.name.en}, "${label}"`, zh: `您的${a.name.zh}，「${f.label.zh || label}」` } });
  }
  return out;
}
/** The words her tick or line belongs to one place or one day: never carried from another filing. */
const HERE = /\b(date|hours?|today|sign|inspection|floor|seats?|square|occupan|address|location|premises|this (site|location|event))\b/i;

/** The draft of a form Placetta never mapped, for the tool result. */
export async function newFormDraft(spots: Spot[], readLabel: (where: string) => string | undefined, w: Book, lang: "en" | "zh", headOf: (where: string) => string | undefined = () => undefined, taught?: Taught | null) {
  const boxes = inOrder(spots), see = boxes.map(sp => seen(sp, readLabel(sp.where), headOf(sp.where))), onFile = onFileOf(w);
  const d = draftForm(see, onFile, await learned(), lang, undefined, taught?.said ? readsOf(taught.said, see) : null);
  // this same form's template; or the closest earlier edition's, where at least a third of the boxes still say the same
  let mold = taught?.mold && Object.keys(taught.mold).length ? taught.mold : null, copies = taught?.copies ?? 1, from: "this form" | "an earlier edition" | null = mold ? "this form" : null, name = "", again = 0;
  if (!mold) for (const o of taught?.olds ?? []) { const c = carry(o.boxes, see), n = Object.values(c.mold).filter(m => m.m || m.q).length, best = mold ? Object.values(mold).filter(m => m.m || m.q).length : 0; if (n >= 4 && c.kept >= see.length / 3 && n > best) { mold = c.mold; copies = o.copies ?? 1; from = "an earlier edition"; name = o.name; again = c.read_again.length; } }
  let out: Drafted[] = d.boxes;
  if (mold) out = overlay(out as (Drafted & Boxed)[], pour(mold, see, onFile), copies);
  if (taught?.phrases && from !== "this form") out = withWords(out as (Drafted & Boxed)[], see, see.map(b => d.readings.get(b.name) ?? { concept: null, pick: "" }), onFile, taught.phrases);
  // a line only some form asks, answered by this business before in the same words: offered, not asked again
  const said = saidBefore(w);
  out = out.map((b, i) => { if (b.tier !== "ask" || b.means || see[i].kind !== "box") return b; const k = phraseKey(b.asks), had = k ? said.get(k) : null; return had && !HERE.test(b.asks) && (!see[i].max || had.value.length <= see[i].max!) ? { ...b, tier: "confirm" as const, value: had.value, from: had.from, why: "answered in these words before" } : b; });
  const check = checkDraft({ ...d, boxes: out }, onFile);
  // anything the read-back doesn't pass is taken off and asked
  const bad = new Set(check.problems.map(p => p.split(":")[0]));
  for (const b of out) if (bad.has(b.box) && b.why !== "answered in these words before") { b.tier = "ask"; b.value = undefined; b.why = "the read-back didn't match its answer"; }
  const L = (b: { en: string; zh: string } | undefined) => b ? b[lang] : undefined, count = (t: Drafted["tier"]) => out.filter(x => x.tier === t).length;
  const asks = asksOf(out, see, lang), picks = (b: Drafted) => (b as Boxed).pick;
  return {
    ...(mold ? { template: { from, copies, boxes: Object.keys(mold).length, ...(name ? { edition: name, read_again: again } : {}), says: from === "this form" ? `Started from the template ${copies} ${copies === 1 ? "business's copy" : "businesses' copies"} of this same form left.` : `Started from the template of "${name}", an earlier edition of this form: ${Object.keys(mold).length} boxes still say the same, and the other ${again} were read again.` } } : {}),
    write_now: out.filter(b => b.tier === "sure" && b.value !== undefined).map(b => ({ box: b.box, label: b.asks, value: b.value, from: L(b.from) })),
    confirm_with_owner: out.filter(b => b.tier === "confirm").map(b => ({ box: b.box, label: b.asks, means: L(b.means), suggested: b.value, from: L(b.from), ...(picks(b) ? { or: picks(b)!.filter(x => x.value !== b.value).map(x => ({ value: x.value, means: CONCEPTS[x.holds.split("|")[0] as Concept][lang] })) } : {}) })),
    ask_owner: asks.questions.map(q => ({ question: q.asks, boxes: q.boxes })),
    ...(asks.choices.length ? { tick_boxes_to_decide: asks.choices.slice(0, 60) } : {}),
    ...(asks.unread.length ? { boxes_not_yet_read: asks.unread.length } : {}),
    left_blank_on_purpose: out.filter(b => b.tier === "blank" || (b.tier === "sure" && b.value === "")).map(b => ({ box: b.box, label: b.asks, why: b.why })),
    reading: { boxes: out.length, written_now: count("sure"), to_confirm: count("confirm"), to_ask: count("ask"), left_blank: count("blank"),
      how: "Each box read from its own words, its section and the boxes beside it, and checked against what boxes worded like it held on the forms Placetta mapped by hand and on the copies businesses approved. write_now: two of these agree and the answer is on file; confirm_with_owner: one is sure; ask_owner: the form's own words, asked once each." },
  };
}

/** The question that has a model read this form as a third reader, or null where there is too little to read. Asked once
    for a form nobody taught her: the first filled copy leaves its template, and no later copy asks again. */
export function readerSheet(name: string, spots: Spot[], readLabel: (where: string) => string | undefined, headOf: (where: string) => string | undefined): string | null {
  const see = inOrder(spots).map(sp => seen(sp, readLabel(sp.where), headOf(sp.where)));
  return readable(see).length < 3 ? null : readPrompt(name, see);
}

/** What a filled copy teaches: the form's template (what each box means, never what anybody wrote), and the words its boxes
    are known by, for other forms. values: what the finished copy holds, by box, as read back from the file. */
export function learnCopy(spots: Spot[], readLabel: (where: string) => string | undefined, headOf: (where: string) => string | undefined, values: Record<string, string>, w: Book, by: string): { boxes: Mold; phrases: [string, string][]; means: number; asks: number } {
  const see = inOrder(spots).map(sp => seen(sp, readLabel(sp.where), headOf(sp.where))), mold = moldOf(see, values, onFileOf(w), by), phrases = new Map<string, string>();
  for (const m of Object.values(mold)) if (m.m?.length === 1 && !m.m[0].startsWith("entity_type|")) { const k = phraseKey(m.l ?? "", m.h); if (k) phrases.set(k, phrases.has(k) && phrases.get(k) !== m.m[0] ? "" : m.m[0]); }
  const all = Object.values(mold);
  return { boxes: mold, phrases: [...phrases].filter(([, h]) => h), means: all.filter(m => m.m).length, asks: all.filter(m => m.q).length };
}
/** Which words of these boxes to look up (form_phrases). */
export const wordsOf = (spots: Spot[], readLabel: (where: string) => string | undefined, headOf: (where: string) => string | undefined): string[] => [...new Set(inOrder(spots).filter(sp => sp.kind === "box").map(sp => { const b = seen(sp, readLabel(sp.where), headOf(sp.where)); return phraseKey(phraseOf(b).text, b.heading) ?? ""; }).filter(Boolean))];
