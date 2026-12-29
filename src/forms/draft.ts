/* A form Odelia has never seen, filled the way a careful person fills it (Dec 17, the founder: "make Odelia infer from
   other filings she has done, and through logic and searching, how to fill out each form she has never seen").

   1. Read: what each box means, from its own words, its section and the boxes beside it (./meaning.ts readForm), and
      what the 100-odd hand-checked maps teach about boxes worded like it (./learned.json). Two readers.
   2. Answer: from what the business already gave Placetta, on its profile and on every filing before this one, each
      answer once, whichever form asked it, with the filing it came from. Two filings that disagree are asked.
   3. Write only what is sure: both readers agree on the box, the answer is on file and agrees with itself, and it fits
      the box in the box's own shape (a ZIP code in a ZIP box, ten digits in a phone box, the date as MM/DD/YYYY).
      A box only one reader is sure of is written and shown for the owner to confirm; anything else is asked, in the
      form's own words, never guessed. The office's boxes, signatures and ID numbers stay blank.
   4. Check: every written box is read again against its answer, and the draft says how much of the form is done.

   Measured on forms held out of the learning (scripts/forms-learn.mts --eval, docs/eval-forms.json). */

import type { Bi, BoxSeen, Concept, Model, Reading } from "./meaning";
import type { Said } from "./boxReader";
import { CONCEPTS, conceptOf, entityKind, guess, readForm } from "./meaning";
import { pick as pickPart } from "./boxes";

/** How sure Odelia is of a box she writes: both readers agree (sure), one does (confirm: written, shown for the owner
    to confirm), or she asks. */
export const SURE = 0.9;
export type Tier = "sure" | "confirm" | "ask" | "blank";

/** The part of an answer a box takes, said plainly. */
const PART: Record<string, Bi> = {
  street: { en: "street", zh: "街道" }, streetno: { en: "street number", zh: "门牌号" }, city: { en: "city", zh: "城市" }, state: { en: "state", zh: "州" },
  zip: { en: "ZIP code", zh: "邮编" }, statezip: { en: "state and ZIP code", zh: "州和邮编" }, citystatezip: { en: "city, state and ZIP code", zh: "城市、州和邮编" },
  country: { en: "country", zh: "国家" }, first: { en: "first name", zh: "名" }, last: { en: "last name", zh: "姓" }, mi: { en: "middle initial", zh: "中间名首字母" },
  phone1: { en: "area code", zh: "区号" }, phone2: { en: "first three digits", zh: "前三位" }, phone3: { en: "last four digits", zh: "后四位" },
};

/** An answer the business already gave, and where. */
export type OnFile = { concept: Concept; value: string; from: Bi; others?: { value: string; from: Bi }[] };

type Facts = { label: Bi; value: Bi; source?: Bi }[];
type Filing = { name: Bi; status?: string; fields: { id: string; label: Bi; value: string }[] };

const BLIND = /^(?:[a-z]{1,3}\d+[_-]?[a-z]?\d*(\[\d+\])?|text\s?\d+|check ?box\s?\d+|field\s?\d+)$/i;
const blank = (v: string) => !v || /^(tbd|unknown|n\/?a|none|-|—|by hand|待定)$/i.test(v.trim());
const same = (a: string, b: string) => a.replace(/[\s.,#-]+/g, " ").trim().toLowerCase() === b.replace(/[\s.,#-]+/g, " ").trim().toLowerCase();

/** Which answer a label holds, the same way a form's box is read (its words, then its id). */
export function conceptOfLabel(id: string, label: string): Concept | null {
  // a fact saved by its label alone ("Contact person", "Registered agent") is read by it too, as an id would be
  const byId = conceptOf(id.trim().replace(/[^A-Za-z0-9]+/g, "_"), label);
  if (byId) return byId;
  const r = readForm([{ name: id, tip: label, kind: "box" }])[0];
  return r.sure && r.concept && !r.pick ? r.concept : null;
}

/** Every answer the business already gave Placetta: its profile first, then its filings (approved and filed ones
    before drafts), each answer once. An answer two places give differently keeps both, and is asked. */
export function answersOnFile(facts: Facts, filings: Filing[]): Map<Concept, OnFile> {
  const out = new Map<Concept, OnFile>();
  const add = (c: Concept | null, value: string, from: Bi) => {
    if (!c || blank(value)) return;
    // "Location: downtown" names a place, not an address a form can take
    if (CONCEPTS[c].kind === "address" && !/\d/.test(value)) return;
    const had = out.get(c);
    if (!had) { out.set(c, { concept: c, value: value.trim(), from }); return; }
    if (!same(had.value, value) && !(had.others ?? []).some(o => same(o.value, value))) (had.others ??= []).push({ value: value.trim(), from });
  };
  for (const f of facts) add(conceptOfLabel(f.label.en, f.label.en), f.value.en, f.source ?? { en: "Your business profile", zh: "您的企业资料" });
  const rank = (s?: string) => (/approved|active|issued/.test(s ?? "") ? 0 : /submitted|filed|review/.test(s ?? "") ? 1 : 2);
  for (const a of [...filings].sort((x, y) => rank(x.status) - rank(y.status)))
    for (const fl of a.fields) {
      const label = fl.label.en.replace(/^line\s+\S+:\s*/i, "");
      add(conceptOfLabel(fl.id, label), fl.value, { en: `Your ${a.name.en}, "${label}"`, zh: `您的${a.name.zh}，「${fl.label.zh || label}」` });
    }
  return out;
}

/** One box, drafted. */
export type Drafted = {
  box: string; page?: number;
  /** what the form calls it, as Odelia read it */
  asks: string;
  /** what she reads it to mean */
  means?: Bi;
  value?: string; from?: Bi; tier: Tier; why: string;
};

/** A value in the shape a box takes, or "" when it can't be (a phone that isn't ten digits for a US phone box). */
export function shaped(c: Concept, pick: string, v: string, box: BoxSeen): string {
  const kind = CONCEPTS[c].kind;
  let out = v.trim();
  if (pick && pick !== "check") out = pickPart(out, pick === "date" ? "date" : pick);
  else if (kind === "date") out = pickPart(out, "date");
  else if (kind === "phone" && /^\+?1?[\s.(-]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}$/.test(out)) out = pickPart(out, "phone");
  else if (c === "ein") out = pickPart(out, "ein");
  // the box's own shape, checked: a part that came out empty, or a value that doesn't look like what the box asks
  if (!out) return "";
  if (pick === "zip" && !/^\d{5}(-\d{4})?$/.test(out)) return "";
  if (pick === "state" && !/^[A-Z]{2}$/.test(out) && out.length > 20) return "";
  if (kind === "email" && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(out)) return "";
  if (c === "ein" && !/^\d{2}-\d{7}$/.test(out)) return "";
  if (kind === "date" && !/^\d{2}\/\d{2}\/\d{4}$/.test(out)) return "";
  if (box.max && out.length > box.max) return "";
  return out;
}

/** What a draft leaves to ask: the questions, each once; the tick boxes the job decides; the boxes whose words weren't read. */
export function asksOf(out: Drafted[], boxes: BoxSeen[], lang: "en" | "zh" = "en") {
  // a box Odelia understood asks for the answer by name; one she didn't, in the form's words
  const asked = new Map<string, { asks: string; means?: Bi; boxes: string[] }>();
  const choices: { box: string; says: string }[] = [], unread: string[] = [];
  const kinds = new Map(boxes.map(b => [b.name, b.kind])), isTick = (name: string) => kinds.get(name) !== "box";
  for (const d of out.filter(x => x.tier === "ask")) {
    // a box whose words weren't read (named only by a code) is never asked by its code; a tick box Odelia doesn't
    // understand ("Change of address") is the job's to decide, not a question to the owner
    if (!d.means && (!d.asks || BLIND.test(d.asks))) { unread.push(d.box); continue; }
    if (!d.means && isTick(d.box)) { choices.push({ box: d.box, says: d.asks }); continue; }
    const k = d.means ? d.means.en : d.asks.toLowerCase();
    if (!k) continue;
    const q = asked.get(k) ?? { asks: d.means ? (lang === "zh" ? d.means.zh : d.means.en) : d.asks, means: d.means, boxes: [] };
    q.boxes.push(d.box);
    asked.set(k, q);
  }
  return { questions: [...asked.values()], choices, unread };
}

/** A qualifier that makes a familiar line its own question ("Billing address", "Project address", "Covered employees"): the
 *  reading may well be the answer, and the owner says so. */
const ITS_OWN = /\b(billing|project|records?|covered|seasonal|under new|new owner(ship)?|previous|former|paid|if different|other than)\b/i;
/** One box read by the rules (r), the word counts (model) and a model that read the whole form (c), as one reading. */
function withThird(r: Reading, b: BoxSeen, c: Said | undefined, model: Model | null, alone: Set<string>): Reading {
  if (b.kind !== "box") return r;
  // the office's boxes, fees, signatures and ID numbers stay blank whoever says otherwise
  if (!r.concept && /office|fee|signature|ID number/.test(r.why)) return r;
  if (r.pick === "check" || r.pick === "choice") return r;
  if (!c) return r.concept && r.sure ? { concept: null, pick: "", sure: false, why: "only one reader made something of this box" } : r;
  const flat = (x: string) => x.replace(/\|date$/, "|").replace(/\|middle$/, "|mi"), mine = [c.concept, ...(c.either ? [c.either] : [])].map(k => flat(`${k}|${c.pick}`));
  const rules = r.sure && r.concept ? [r.concept, ...(r.either ? [r.either] : [])].map(k => flat(`${k}|${r.pick}`)) : [], second = model ? flat(guess(model, b).cls) : "";
  const same = rules.find(x => mine.includes(x));
  // a rule reading that knows more (whether "business name" is the trade name's box, "if different") is kept where it agrees
  if (same) return { ...r, why: r.why, sure: true };
  if (!mine.includes(second) || ITS_OWN.test(`${b.printed ?? ""} ${b.tip ?? ""} ${b.name}`) || (!r.concept && /someone else|second/.test(r.why))) alone.add(b.name);
  return { concept: c.concept, pick: c.pick, ...(c.either ? { either: c.either } : {}), sure: true, why: "read with the whole form in view", ...(r.ifDifferent && r.concept === c.concept ? { ifDifferent: true } : {}) };
}

/** The whole form, drafted: every box with what it means, its answer and how sure; the questions for the owner, each
    once and in the form's words; and how much of the form is ready. model: the learned reader (./learned.json); without
    it nothing is sure, everything Odelia's rules read is shown to confirm. */
export function draftForm(boxes: BoxSeen[], onFile: Map<Concept, OnFile>, model?: Model | null, lang: "en" | "zh" = "en",
  /** what owners confirmed each box of this same form means, on earlier copies (by hand in tests; formMold.ts lays templates over the draft): one business's
   *  confirmation is shown to confirm, two businesses' is written */
  known?: Map<string, { concept: Concept; pick: string; by: number }>,
  /** what a model that read the whole form says each box asks for (./boxReader.ts), or nothing where it wasn't asked */
  third?: Map<string, Said> | null) {
  // three readers, one rule: a reading is written when the model and one of the other two say the same; the model's alone is
  // put to the owner; what only the rules or the counts say, on a form the model read and passed over, is asked (on 19
  // official forms kept from all three, those were right 3 times in 27: docs/REHEARSALS.md)
  const alone = new Set<string>();
  const reads: Reading[] = readForm(boxes).map((r, i) => third?.size ? withThird(r, boxes[i], third.get(boxes[i].name), model ?? null, alone) : r).map((r, i) => {
    const k = known?.get(boxes[i].name);
    if (!k) return r;
    const [pick, option] = k.pick.split(":");
    return { concept: k.concept, pick, ...(option ? { option } : {}), sure: true, why: k.by >= 2 ? `confirmed on ${k.by} businesses' filings of this same form` : "confirmed on an earlier filing of this same form" };
  });
  const out: Drafted[] = [];
  const written = new Map<Concept, string>();
  const kind = (entityType?: string) => entityType ? entityKind(entityType) : null;
  const myKind = kind(onFile.get("entity_type")?.value);
  boxes.forEach((b, i) => {
    const r = reads[i], asks = (b.printed?.split("|").pop() || b.tip || b.name.split(".").pop() || "").trim().slice(0, 160);
    const base = { box: b.name, page: b.page, asks };
    if (!r.concept) { out.push({ ...base, tier: /office|fee|signature|ID number|someone else|second/.test(r.why) ? "blank" : "ask", why: r.why }); return; }
    const part = PART[r.pick];
    const means = part ? { en: `${CONCEPTS[r.concept].en}: ${part.en}`, zh: `${CONCEPTS[r.concept].zh}：${part.zh}` } : { en: CONCEPTS[r.concept].en, zh: CONCEPTS[r.concept].zh };
    // the second reader: what boxes worded like this one held on the forms Placetta mapped by hand
    const second = model ? guess(model, b) : null;
    const cls = `${r.concept}|${r.pick}`;
    const confirmedTwice = (known?.get(b.name)?.by ?? 0) >= 2;
    const byThree = !!third?.size && r.pick !== "check" && r.pick !== "choice" && b.kind === "box";
    const agree = confirmedTwice || byThree ? confirmedTwice || !alone.has(b.name) : !!second && (second.cls === cls || second.cls.replace(/\|date$/, "|") === cls.replace(/\|date$/, "|") || (!!r.either && second.cls === `${r.either}|${r.pick}`));
    if (!r.sure) { out.push({ ...base, means, tier: "ask", why: r.why }); return; }
    // a list of the kinds of entity: the business's own, when exactly one choice is it
    if (r.pick === "choice") {
      const hits = (b.options ?? []).filter(o => myKind && entityKind(o) === myKind);
      if (hits.length !== 1) { out.push({ ...base, means, tier: "ask", why: myKind ? "no single choice is the business's kind of entity" : "the business's kind of entity isn't on file" }); return; }
      out.push({ ...base, means, value: hits[0], from: onFile.get("entity_type")!.from, tier: agree ? "sure" : "confirm", why: `the business is ${myKind}` });
      return;
    }
    // a tick box for a kind of entity: ticked when it is the business's own kind, left alone when it isn't
    if (r.pick === "check") {
      if (!myKind) { out.push({ ...base, means, tier: "ask", why: "the business's kind of entity isn't on file" }); return; }
      const f = onFile.get("entity_type")!;
      out.push({ ...base, means, value: r.option === myKind ? "Yes" : "", from: f.from, tier: agree ? "sure" : "confirm", why: r.option === myKind ? `the business is ${myKind === "LLC" ? "an LLC" : `a ${myKind.toLowerCase()}`}` : `the business isn't ${r.option === "LLC" ? "an LLC" : `a ${r.option!.toLowerCase()}`}` });
      return;
    }
    let f = onFile.get(r.concept);
    // "Business name": the trade name, or the legal name the form may mean; asked only when the two differ
    if (r.either) {
      const other = onFile.get(r.either);
      if (f && other && !same(f.value, other.value)) { out.push({ ...base, means, tier: "ask", why: "the form says \"business name\", and the trade name and the legal name differ: which it means is the form's to say" }); return; }
      f ??= other;
    }
    if (!f) { out.push({ ...base, means, tier: "ask", why: "not on file yet" }); return; }
    if (f.others?.length) { out.push({ ...base, means, tier: "ask", why: `two answers on file: "${f.value}" (${f.from.en}) and "${f.others[0].value}" (${f.others[0].from.en})` }); return; }
    // "Mailing address (if different)" and "Trade name (if different from line 1)": left blank when it's the same
    if (r.ifDifferent) {
      const twin = r.concept === "dba" ? onFile.get("legal_name")?.value : r.concept === "mailing" ? onFile.get("address")?.value : r.concept === "address" ? onFile.get("mailing")?.value : undefined;
      if (twin && same(twin, f.value)) { out.push({ ...base, means, value: "", from: f.from, tier: "sure", why: "the form asks only if it's different, and it's the same" }); return; }
    }
    const v = shaped(r.concept, r.pick, f.value, b);
    if (!v) { out.push({ ...base, means, tier: "ask", why: b.max && f.value.length > b.max ? `the answer on file doesn't fit the box (${b.max} characters)` : "the answer on file doesn't fit this box's shape" }); return; }
    written.set(r.concept, f.value);
    out.push({ ...base, means, value: v, from: f.from, tier: agree ? "sure" : "confirm", why: agree ? `${r.why}; boxes worded like this held the same answer on the forms Placetta mapped by hand` : `${r.why}; Odelia's reading, for the owner to confirm` });
  });
  const { questions, choices, unread } = asksOf(out, boxes, lang);
  const count = (t: Tier) => out.filter(x => x.tier === t).length;
  return {
    boxes: out,
    readings: new Map(boxes.map((b, i) => [b.name, reads[i]])),
    questions, choices, unread,
    done: { sure: count("sure"), confirm: count("confirm"), ask: count("ask"), left_blank: count("blank"), of: out.length },
  };
}

/** Each written box read back against the answer it took (the same rule the hand-checked maps' fills pass,
    ./readback.ts): the value is what the business gave, in the box's shape. What doesn't pass is taken off and asked. */
export function checkDraft(d: ReturnType<typeof draftForm>, onFile: Map<Concept, OnFile>): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  for (const b of d.boxes) {
    if (!b.value || b.tier === "ask" || b.tier === "blank") continue;
    if (!b.from) problems.push(`${b.box}: written with no source`);
    // answers that came the same way ("You told me") share a source: the value is right when it is any of theirs (Dec 26:
    // only the first was looked at, so the phone, the EIN and the address an owner typed in one sitting were taken off as
    // "not from" the legal name, and asked again)
    const srcs = [...onFile.values()].filter(f => f.from.en === b.from?.en), digits = b.value.replace(/\D/g, ""), head = b.value.toLowerCase().slice(0, 4);
    if (srcs.length && b.value !== "Yes" && !srcs.some(src => (digits.length > 1 && src.value.replace(/\D/g, "").includes(digits)) || src.value.toLowerCase().includes(head)))
      problems.push(`${b.box}: "${b.value}" isn't from "${srcs.map(x => x.value).join('", "').slice(0, 200)}"`);
  }
  return { ok: !problems.length, problems };
}
