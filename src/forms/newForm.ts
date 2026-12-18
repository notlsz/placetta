/* What fill_document hands Odelia for an agency PDF Placetta has no map for: every box read (./meaning.ts), answered from
   the business's profile and its earlier filings, and sorted into what she writes now, what she asks the owner to
   confirm in one question, and what she asks (./draft.ts). The learned reader (./learned.json, 100 KB) loads only here. On Odelia's server this runs in the forms function
   (src/server/newform-entry.ts), which agent-run asks (svc.newForm), so agent-run carries none of it. */

import type { Spot } from "../docFill";
import type { Workspace } from "../model";
import type { BoxSeen, Concept, Model } from "./meaning";
import { CONCEPTS } from "./meaning";
export { formPrint } from "./formPrint";
import { answersOnFile, checkDraft, draftForm } from "./draft";

let model: Model | null | undefined;
const isModel = (m: unknown): m is Model => !!m && typeof m === "object" && !!(m as Model).classes && typeof (m as Model).vocab === "number";
/** The learned reader. Without it nothing is written without the owner's yes: every box she reads is put to confirm. */
async function learned(): Promise<Model | null> {
  if (model) return model;
  try { const m = ((await import("./learned.json")) as unknown as { default: unknown }).default; model = isModel(m) ? m : null; } catch { model = null; }
  return model;
}

/** A listed PDF box as the reader sees it; read: the label printed beside it, as the model read it off the page. */
export const seen = (sp: Spot, read?: string, heading?: string): BoxSeen => ({
  name: sp.where, tip: sp.tip, printed: read && read !== sp.label ? read : undefined, heading: heading || undefined,
  kind: sp.kind === "check" ? "check" : sp.kind === "choice" ? "choice" : "box",
  options: sp.options, page: sp.page ? sp.page - 1 : undefined, at: sp.at, max: sp.max,
});

/** A learned map as form_maps keeps it: box name to its meaning and the workspaces that confirmed it. */
export type KnownBoxes = Record<string, { c: string; p?: string; by?: unknown[] }>;
const known = (k?: KnownBoxes | null) => new Map(Object.entries(k ?? {}).filter(([, v]) => v && typeof v.c === "string" && v.c in CONCEPTS)
  .map(([b, v]) => [b, { concept: v.c as Concept, pick: typeof v.p === "string" ? v.p : "", by: Array.isArray(v.by) ? v.by.length : 1 }]));

/** The draft of a form Placetta never mapped, for the tool result. */
export async function newFormDraft(spots: Spot[], readLabel: (where: string) => string | undefined, w: Pick<Workspace, "facts" | "apps">, lang: "en" | "zh", headOf: (where: string) => string | undefined = () => undefined, learnedMap?: KnownBoxes | null) {
  const boxes = spots.filter(sp => sp.kind === "box" || sp.kind === "check" || sp.kind === "choice")
    // reading order: page, then top to bottom, then left to right (a box's neighbours are read with it)
    .sort((a, b) => ((a.page ?? 0) - (b.page ?? 0)) || (a.at && b.at ? (Math.abs(a.at[3] - b.at[3]) > 4 ? b.at[3] - a.at[3] : a.at[0] - b.at[0]) : 0));
  const onFile = answersOnFile(w.facts, w.apps.map(a => ({ name: a.name, status: a.status, fields: a.fields })));
  const d = draftForm(boxes.map(sp => seen(sp, readLabel(sp.where), headOf(sp.where))), onFile, await learned(), lang, known(learnedMap));
  const check = checkDraft(d, onFile);
  // anything the read-back doesn't pass is taken off and asked
  const bad = new Set(check.problems.map(p => p.split(":")[0]));
  for (const b of d.boxes) if (bad.has(b.box)) { b.tier = "ask"; b.value = undefined; b.why = "the read-back didn't match its answer"; }
  const L = (b: { en: string; zh: string } | undefined) => b ? b[lang] : undefined;
  const byName = new Map(boxes.map(sp => [sp.where, sp]));
  return {
    // what each box was read to mean, for saving once the owner confirms (form_maps); kept out of what Odelia reads
    meanings: Object.fromEntries(d.boxes.flatMap(b => { const r = d.readings.get(b.box); return r?.concept && byName.has(b.box) ? [[b.box, { c: r.concept, p: r.option ? `${r.pick}:${r.option}` : r.pick }]] : []; })) as KnownBoxes,
    write_now: d.boxes.filter(b => b.tier === "sure" && b.value !== undefined).map(b => ({ box: b.box, label: b.asks, value: b.value, from: L(b.from) })),
    confirm_with_owner: d.boxes.filter(b => b.tier === "confirm").map(b => ({ box: b.box, label: b.asks, means: L(b.means), suggested: b.value, from: L(b.from) })),
    ask_owner: d.questions.map(q => ({ question: q.asks, boxes: q.boxes })),
    ...(d.choices.length ? { tick_boxes_to_decide: d.choices.slice(0, 60) } : {}),
    ...(d.unread.length ? { boxes_not_yet_read: d.unread.length } : {}),
    left_blank_on_purpose: d.boxes.filter(b => b.tier === "blank" || (b.tier === "sure" && b.value === "")).map(b => ({ box: b.box, label: b.asks, why: b.why })),
    reading: { boxes: d.done.of, written_now: d.done.sure, to_confirm: d.done.confirm, to_ask: d.done.ask, left_blank: d.done.left_blank,
      how: "Each box read from its own words, its section and the boxes beside it, and checked against what boxes worded like it held on the forms Placetta mapped by hand. write_now: both readings agree and the answer is on file; confirm_with_owner: one reading is sure; ask_owner: the form's own words, asked once each." },
  };
}
