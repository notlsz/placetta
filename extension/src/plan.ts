// Saudade's planner: which approved value goes in which box of the page the owner has open, worked out in their own
// browser in milliseconds, with no model call and nothing sent anywhere.
//
// Three sources, strongest first:
//   recipe  the box was mapped before on this form (a page the owner approved, or a model's map they kept): which
//           approved field goes in it, never the value itself, like the filer's recorded steps (worker/filer/src/types.ts Act)
//   model   one model call mapped the whole page: box to field name. The model sees the boxes' labels and the fields'
//           names, never a value (browser-step, mode "map")
//   rules   the cloud filer's own reading of a box (worker/filer/src/derive.ts readingsFor) picks one value. On a form no
//           one mapped, a rules pick is filled only when the box's words name the same thing as the field's
//           ("Business phone number" for "Business phone"); the rest are shown as Odelia's guess, for the owner to check
//
// Whatever the source, every value passes the filer's last gate (worker/filer/src/guards.ts fieldFor, optionFor): the
// same rules that hold on a cloud filing hold here. A password, code, card, bank or government ID box is never planned
// (supabase/functions/browser-step/policy.ts secretEl), and a box the owner typed in is never overwritten.
import { dateOf, readingsFor, type FieldText } from "../../worker/filer/src/derive.ts";
import { fieldFor, optionFor } from "../../worker/filer/src/guards.ts";
import { secretEl, commitEl, type El } from "../../supabase/functions/browser-step/policy.ts";
import type { Payload } from "../../worker/filer/src/types.ts";

/** A box as content.js reads it: the filer's FieldText, the element's number on the page, and a key that stays the
 *  same on the next visit to the form (its name, else its id, else its label). */
export type Box = FieldText & { i: number; key: string; autocomplete?: string; owner?: boolean; filled?: boolean; /** the fieldset's legend or the heading above the box */ section?: string };
/** box key -> the approved field's English label */
export type Recipe = Record<string, string>;
export type Source = "recipe" | "model" | "rules";
export type Entry = { i: number; key: string; field: string; value: string; source: Source; sure: boolean };
export type Plan = { entries: Entry[]; open: Box[]; secret: Box[]; owner: Box[]; ms: number };

const norm = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** The key a recipe remembers a box by: kind, then its name, id or label, without the marks a page adds (" *", ":"). */
export const boxKey = (b: Pick<Box, "tag" | "type" | "name" | "id" | "label">) =>
  `${b.tag ?? "input"}:${(b.type ?? "").toLowerCase()}:${norm(b.name || "") || norm(b.id || "") || norm(b.label || "")}`.slice(0, 160);

const asEl = (b: Box): El => ({ i: b.i, tag: b.tag ?? "input", type: b.type, label: [b.label, b.name, b.id].filter(Boolean).join(" "), autocomplete: b.autocomplete });
export const secretBox = (b: Box) => secretEl(asEl(b));
const fileBox = (b: Box) => /^(file|hidden|submit|button|image|reset|password)$/i.test(b.type ?? "");

/** The values one approved field can take in this box: its readings by the rules (a date in the form's own order, one
 *  part of an address), else the whole approved value; each one let through by the filer's gate. */
export function valuesFor(p: Payload, field: string, box: Box, page: Box[], site?: string): string[] {
  const f = (p.fields ?? []).find((x) => x.label.en === field);
  if (!f || !f.value.trim()) return [];
  const one: Payload = { fields: [f] };
  const read = [...new Set(readingsFor(one, box, page, site).map((r) => r.value))];
  const tries = read.length ? read : box.tag === "select" ? (box.options ?? []) : [f.value];
  const gate = box.tag === "select" ? optionFor : fieldFor;
  return tries.filter((v) => gate(v, p, box, page, site));
}

const STOP = new Set(["the", "of", "a", "an", "and", "or", "your", "s", "de", "la", "le", "du", "des", "el", "los", "der", "die", "das"]);
const SAME: [RegExp, string][] = [[/\b(f?ein|employer identification( number)?|federal tax id)\b/g, "ein"], [/\b(telephone|tel|phone number|mobile)\b/g, "phone"],
  [/\b(e ?mail( address)?)\b/g, "email"], [/\b(zip( code)?|postal code|postcode)\b/g, "zip"], [/\b(company|entity|organization|organisation|legal)\b/g, "business"], [/\b(dba|trade name|trading name)\b/g, "dba"]];
const seq = (s: string) => { let x = norm(s).replace(/\bs\b/g, " "); for (const [re, to] of SAME) x = x.replace(re, to); return x.split(" ").filter((w) => w && !STOP.has(w)); };
const words = (s: string) => new Set(seq(s));
/** The field's kind is the last word of its name ("address" in "Business address", "phone" in "Owner's phone"): when
 *  the box says that word and the owner approved only one field of that kind, a part the rules read for it is sure
 *  ("Street address" takes the street of the one approved address). Two addresses, two phones: whose is the model's call. */
const kindOf = (field: string) => [...words(field)].pop() ?? "";
export function kindAgrees(box: Box, field: string, p: Payload): boolean {
  const k = kindOf(field);
  if (!/^(address|phone|email|website|zip)$/.test(k)) return false;
  const b = words([box.label, box.hint].filter(Boolean).join(" "));
  return b.has(k) && (p.fields ?? []).filter((f) => kindOf(f.label.en) === k).length === 1;
}
/** Whether a value the rules placed may go in with no model and no one checking first. Only kinds a box's own words and
 *  type pin down; measured on the blind held-out sets (docs/SAUDADE.md), where everything else was the wrong person's,
 *  the wrong name or the wrong format often enough to need the model's one read of the page:
 *  a date only as the box asks for it (a bare 2027-03-15 where a form wants 15/03/2027 is wrong); a nationality, a
 *  country, a yes or no and an amount only as one of the box's own options; a value in another script than the one the
 *  owner approved, never (a reading translated it); a business's name only where it can't be its trading name, and the
 *  other way round; a person's name only where the box names their role. */
const LATIN = /[A-Za-z\u00C0-\u024F]/, OTHER_SCRIPT = /[^\u0000-\u024F\u1E00-\u1EFF\s\d\p{P}\p{S}]/u;
const ROLE = /\b(owner|director|applicant|contact|officer|partner|member|manager|agent|secretary|shareholder|proprietor|signer|declarant)\b/i;
export function safeSure(e: { field: string; value: string }, box: Box, p: Payload): boolean {
  const v = e.value.trim(), f = e.field, label = `${box.label} ${box.hint ?? ""}`, choice = box.tag === "select";
  const approved = (p.fields ?? []).find((x) => x.label.en === f)?.value ?? "";
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(v) && box.type !== "date") return false;
  if (dateOf(v) && !/\b(d{1,2}|m{1,2}|y{2,4}|j{1,2}|t{1,2}|a{2,4}|mmm|month|day|year)\b|[年月日]/i.test(label) && box.type !== "date") return false;
  if (/nationalit|citizenship|country|pays|pa[ií]s|land\b|国籍|国家/i.test(f + " " + label) && !choice) return false;
  if (/^(yes|no|y|n|true|false)$/i.test(v) && !choice) return false;
  if (/\d/.test(v) && /(\b(EUR|USD|BRL|GBP|CAD|AUD|JPY|CNY|HKD|SGD|MXN|INR)\b|[€$£¥₹])/.test(v + " " + label) && !choice) return false;
  if (OTHER_SCRIPT.test(v) && !OTHER_SCRIPT.test(approved)) return false;
  if (/\p{L}/u.test(v) && LATIN.test(approved) && !LATIN.test(v)) return false;
  const trading = (p.fields ?? []).some((x) => /\b(trad(e|ing) name|dba|doing business)\b/i.test(x.label.en));
  if (trading && /\b(business|company|legal|entity) name\b/i.test(f) && !/\b(legal|registered|company|entity|corporate|incorporat)/i.test(label)) return false;
  if (/\b(trad(e|ing) name|dba|doing business)\b/i.test(f) && !/\b(trad(e|ing)|dba|doing business|fictitious|assumed)\b/i.test(label)) return false;
  const role = f.match(ROLE);
  if (role && !new RegExp(`\\b${role[1]}`, "i").test(label) && !/\b(full name|your name)\b/i.test(label)) return false;
  return true;
}

/** The box's own words name what the field holds: the field's name, word for word and in order, is in the box's label
 *  ("Legal business name" holds "Business name"; "Number of persons employed by Business" does not hold "Company
 *  number", though it has both words). */
export function namesAgree(box: Box, field: string): boolean {
  const b = ` ${seq(box.label).join(" ")} `, f = seq(field).join(" ");
  return f.length > 0 && b.includes(` ${f} `);
}

/** The plan for one page: what goes where, what is left for the owner, and what only the owner types. */
export function planPage(p: Payload, boxes: Box[], site: string, recipe: Recipe = {}, mapped: Recipe = {}): Plan {
  const t0 = performance.now();
  const entries: Entry[] = [], open: Box[] = [], secret: Box[] = [], owner: Box[] = [];
  const page = boxes.filter((b) => !fileBox(b));
  for (const b of page) {
    if (secretBox(b)) { secret.push(b); continue; }
    if (b.owner) { owner.push(b); continue; }
    const known = recipe[b.key] ?? mapped[b.key];
    if (known) {
      const vs = valuesFor(p, known, b, page, site);
      if (vs.length === 1) entries.push({ i: b.i, key: b.key, field: known, value: vs[0], source: recipe[b.key] ? "recipe" : "model", sure: true });
      else open.push(b);
      continue;
    }
    const gate = b.tag === "select" ? optionFor : fieldFor;
    const rs = readingsFor(p, b, page, site);
    const vs = [...new Set(rs.map((r) => r.value))];
    if (vs.length === 1 && gate(vs[0], p, b, page, site)) {
      const field = rs[0].field;
      const e = { field, value: vs[0] };
      entries.push({ i: b.i, key: b.key, field, value: vs[0], source: "rules", sure: (namesAgree(b, field) || kindAgrees(b, field, p)) && safeSure(e, b, p) });
      continue;
    }
    // no rule reads a part for it: a box whose own words name exactly one approved field takes that field's whole value
    const named = (p.fields ?? []).filter((f) => namesAgree(b, f.label.en));
    const whole = named.length === 1 ? valuesFor(p, named[0].label.en, b, page, site) : [];
    if (whole.length === 1) entries.push({ i: b.i, key: b.key, field: named[0].label.en, value: whole[0], source: "rules", sure: safeSure({ field: named[0].label.en, value: whole[0] }, b, p) });
    else open.push(b);
  }
  // one approved field read into a block of boxes ("Street address", "City", "State", "ZIP" under one heading): once one
  // box of the block is sure of it, the block's other parts of the same field are too
  const byI = new Map(page.map((b) => [b.i, b]));
  const sureIn = new Set(entries.filter((e) => e.sure).map((e) => `${byI.get(e.i)?.section ?? ""}\u0000${e.field}`));
  for (const e of entries) if (!e.sure && e.source === "rules" && byI.get(e.i)?.section && sureIn.has(`${byI.get(e.i)!.section}\u0000${e.field}`) && safeSure(e, byI.get(e.i)!, p)) e.sure = true;
  return { entries, open, secret, owner, ms: performance.now() - t0 };
}

/** What a model's map may hold: a key that is a box on this page, a field that is approved, no secret box. */
export function readMap(pairs: unknown, boxes: Box[], p: Payload): Recipe {
  const fields = new Set((p.fields ?? []).map((f) => f.label.en));
  const byKey = new Map(boxes.map((b) => [b.key, b]));
  const out: Recipe = {};
  for (const x of Array.isArray(pairs) ? pairs : []) {
    const k = typeof x?.k === "string" ? x.k : "", f = typeof x?.field === "string" ? x.field : "";
    const b = byKey.get(k);
    if (b && fields.has(f) && !secretBox(b)) out[k] = f;
  }
  return out;
}

/** The recipe to keep once the owner has seen a page filled: each box and the field that went in it, never a value. */
export const recipeOf = (entries: Entry[]): Recipe => Object.fromEntries(entries.filter((e) => e.sure).map((e) => [e.key, e.field]));

/** The page's own button that moves on without filing anything ("Next", "Continue", "Weiter", "下一步"), or none. */
const NEXT = /^(next|continue|save and continue|save & continue|proceed|weiter|suivant|continuer|siguiente|continuar|avanti|próximo|下一步|继续|繼續|次へ|다음)\b/i;
export function nextButton(buttons: { i: number; label: string; type?: string; tag?: string }[]): number | null {
  const ok = buttons.filter((b) => NEXT.test(b.label.trim()) && !commitEl({ i: b.i, tag: b.tag ?? "button", type: b.type === "submit" ? "button" : b.type, label: b.label }));
  return ok.length === 1 ? ok[0].i : null;
}
/** The page's own button that files, pays, sends or agrees: clicked only after the owner's Approve. */
export function commitButton(buttons: { i: number; label: string; type?: string; tag?: string }[]): number | null {
  const c = buttons.filter((b) => commitEl({ i: b.i, tag: b.tag ?? "button", type: b.type, label: b.label }) && !NEXT.test(b.label.trim()));
  return c.length === 1 ? c[0].i : null;
}

/** The approved values Saudade may type: every field but one that holds a password, a code, a card, a bank account or
 *  a person's government ID (those are always the owner's to type). */
export const cleanPayload = (p: Payload): Payload => ({ fields: (p.fields ?? []).filter((f) => f.value?.trim() && !secretEl({ i: 0, tag: "input", label: f.label.en || f.label.zh })) });

/** What the owner said, as one of Saudade's commands, read on the words heard so far (the speech engine's partial
 *  result), so the page moves while they are still finishing the sentence. The last command said wins ("fill it, no,
 *  stop" stops). Approving a filing, a payment or a send is never a voice command: it is a click on Approve. */
export type Command = "fill" | "show" | "undo" | "next" | "stop" | "review";
const SAID: [Command, RegExp][] = [
  ["stop", /\b(stop|pause|hold on|wait)\b|停|暂停|别动|等一下/gi],
  ["undo", /\b(undo|take (it|that) back|clear it)\b|撤销|撤回|还原/gi],
  ["show", /\b(show me|where does|guide me|show it)\b|给我看|告诉我|显示|在哪/gi],
  ["fill", /\b(fill( it| this| them| everything| (it|this|the form) (in|out))?|do it|go ahead)\b|填好|填一下|帮我填|填写/gi],
  ["next", /\b(next( page)?|continue|keep going)\b|下一步|下一页|继续/gi],
  ["review", /\b(submit|send it|file it|review)\b|提交|检查一下|核对/gi],
];
export function commandOf(said: string): Command | null {
  let best: Command | null = null, at = -1;
  for (const [c, re] of SAID) for (const m of said.matchAll(re)) if (m.index! > at) { at = m.index!; best = c; }
  return best;
}
