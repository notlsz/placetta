/* The mold of an agency's PDF: what each of its boxes is for, learned from copies businesses filled in and approved
   (Dec 26, the founder: "For each document filled, make odelia self improve ... for the same forms she can create a
   template she can start off from next time").

   A mapped form (./maps) was read by a person box by box. A mold is made by filling the form once. Every approved copy
   says, box by box, which of the business's own answers was written there, so what a box holds is read from the answer in
   it, whoever wrote it: Odelia, the owner, a specialist, or an accountant last year. Where one copy can't tell two
   meanings apart (the owner is also the contact), both are kept, and the next business whose answers differ settles it.

   Three things come out of a copy, and none of them is anybody's answer:
     - a box that holds an answer every form asks for: its meaning ("the mailing address's city");
     - a box only this form asks: its question, in the form's own words, so the next business is asked it once, up front;
     - a box left empty, or a tick, and on how many copies.
   What a later copy contradicts is corrected on that box alone.

   The same form starts from its mold. A new edition of it starts from the old edition's (carry). A form nobody has filed
   starts from what boxes worded like its own meant on every other form (phrases). Pure functions: Odelia's server, the
   app and the tests share them. The database merges copies the same way (form_mold_learn in the migration). */

import type { BoxSeen, Concept } from "./meaning";
import { CONCEPTS, phraseOf, readForm, words } from "./meaning";
import { shaped, type OnFile } from "./draft";

/** What a box holds: an answer and the part of it, "address|city"; "ein|". */
export type Holds = string;
export type MoldBox = {
  /** its meaning; more than one while the copies so far can't tell them apart, the one its own words choose first */
  m?: Holds[];
  /** the way the form takes a number, when it isn't the usual one: digits only */
  f?: "digits";
  /** only this form asks it: asked in these words */
  q?: true;
  /** the words the form prints for it, and the heading over its section (a box named only by a code is read off the page
      once, on the first copy, and never again) */
  l?: string; h?: string;
  /** copies that agree with this (workspaces), and how many disagreed since */
  by: string[]; no?: number;
  /** a tick box: ticked on this many copies; any box: left empty on this many */
  t?: number; e?: number;
};
export type Mold = Record<string, MoldBox>;

const flat = (s: string) => s.normalize("NFKC").replace(/[\s.,#\-/()]+/g, " ").trim().toLowerCase();
const PICKS: Partial<Record<(typeof CONCEPTS)[Concept]["kind"], string[]>> = {
  name: ["", "first", "last"], address: ["", "street", "city", "state", "zip", "statezip", "citystatezip"], phone: ["", "phone1", "phone2", "phone3"], date: ["", "date"],
};
/** Every answer on file that is what stands in this box, by the part of it the box takes. */
export function heldBy(value: string, box: BoxSeen, onFile: Map<Concept, OnFile>): Holds[] {
  const v = flat(value), n = /^[\d\s().+\-/]+$/.test(value) ? value.replace(/\D/g, "") : "", out: Holds[] = [];
  if (!v || (v.length < 2 && !/^\d$/.test(v))) return out;
  for (const [c, f] of onFile) {
    const kind = CONCEPTS[c].kind, picks = c === "ein" ? ["", "ein1", "ein2"] : PICKS[kind] ?? [""];
    for (const p of picks) {
      const s = shaped(c, p, f.value, { ...box, max: undefined });
      if (s && (flat(s) === v || (n.length >= 6 && n === s.replace(/\D/g, "") && /^[\d\s().+\-/]+$/.test(s))) && !out.includes(`${c}|${p === "date" ? "" : p}`)) out.push(`${c}|${p === "date" ? "" : p}`);
    }
  }
  return out;
}

/** The part of an answer the box's words ask for, to tell "CA" the state of the address from "CA" the state of formation. */
const PART_WORDS: [RegExp, (h: Holds) => boolean][] = [
  [/\bzip|postal/, h => /\|(zip|statezip|citystatezip)$/.test(h)], [/\bcity|town\b/, h => /\|(city|citystatezip|)$/.test(h) && !/^(formation_state|county)/.test(h)],
  [/incorporat|formation|organized|formed/, h => /^formation_/.test(h)], [/\bstate\b/, h => /\|(state|statezip|citystatezip)$|^formation_state/.test(h)],
  [/county/, h => /^county/.test(h)], [/e-?mail/, h => /email\|/.test(h)], [/phone|telephone|\btel\b|cell/, h => /phone/.test(h)], [/\bfax\b/, h => /^fax/.test(h)],
];
/** Whose answer the box's words, or the heading over it, say it is. */
const WHOSE: [RegExp, RegExp][] = [
  [/\bmail(ing)?\b/, /^mailing/], [/agent/, /^agent/], [/\bowner|proprietor|member|partner/, /^owner|^signer/], [/contact/, /^contact/], [/sign|print(ed)? name|applicant|authorized/, /^signer/],
  [/legal|entity|corporat|llc|licensee|taxpayer|employer/, /^legal_name|^address|^phone|^email/], [/dba|trade|doing|establishment|facility|store|restaurant/, /^dba|^address|^phone|^email/],
  [/business|company|premises|location|physical|principal/, /^(legal_name|dba|address|phone|email|description|fax|website)/],
];
/** The meanings the box's words leave standing by the part they ask for ("City" is never the state of formation). */
function parts(holds: Holds[], box: BoxSeen): Holds[] {
  const says = `${phraseOf(box).text} `.toLowerCase(); let left = holds;
  for (const [re, ok] of PART_WORDS) if (re.test(says)) { const n = left.filter(ok); if (n.length) left = n; }
  return left;
}
/** Of meanings still open, the ones whose person or place the box's words name: its own words, its section, its heading. */
export function named(holds: Holds[], box: BoxSeen, reading?: Holds[]): Holds[] {
  if (holds.length < 2) return holds;
  const read = reading ? holds.filter(h => reading.includes(h)) : []; if (read.length) return read;
  for (const text of [`${phraseOf(box).text} `, `${box.name.split(".").slice(0, -1).join(" ")} `, box.heading ?? ""].map(t => t.toLowerCase())) for (const [re, ok] of WHOSE) if (re.test(text)) { const n = holds.filter(h => ok.test(h)); if (n.length && n.length < holds.length) return n; }
  return holds;
}
/** A company's name, not a person's: it has no first and last name, and it isn't the person an agent line may name. */
const COMPANY = /\b(l\.?l\.?c|inc|corp|corporation|company|co|ltd|limited|l\.?l?\.?p|agents?|services?|group|holdings|trust|bank)\b\.?/i;
/** A line for the other kind: a person's first name where the answer is a company, a company's line where it's a person. */
const otherKind = (holds: Holds, value: string, says: string): string | null => {
  const [c, part] = holds.split("|"); if (!/^(agent|owner|signer|contact)$/.test(c)) return null;
  if (/^(first|last|mi)$/.test(part) && COMPANY.test(value)) return "a person's name, and this one is a company";
  if (/\b(organi[sz]ation|corporation|company|entity)\b/i.test(says) && /\bagent/i.test(says) && !COMPANY.test(value) && !/individual|person/i.test(says)) return "asked only when the agent is a company, and this one is a person";
  return null;
};
const PEOPLE = /^(owner|signer|contact|agent)/;
/** What the reader makes of a box, as meanings: the trade name and the legal name where the form says only "business name". */
const readAs = (r: ReturnType<typeof readForm>[number]): Holds[] => (r.concept ? [`${r.concept}|${r.pick === "date" ? "" : r.pick}`, ...(r.either ? [`${r.either}|${r.pick}`] : [])] : []);
const digits = (x: string) => x.replace(/\D/g, "");

/** The words the form prints for a box, as printed (phraseOf's, with their capitals). */
const printedAs = (b: BoxSeen): string => { const f = phraseOf(b); return (f.from === "tip" ? b.tip! : f.from === "printed" ? b.printed!.split("|").map(x => x.trim()).filter(Boolean).pop()! : f.text).replace(/\s+/g, " ").trim().slice(0, 160); };
const UNTICKED = /^(n|no|false|unchecked|off|0|否|不)$/i;
/** One approved copy, as a mold: what each box held, by its meaning or its question. Values are read here and not kept. */
export function moldOf(boxes: BoxSeen[], values: Record<string, string>, onFile: Map<Concept, OnFile>, by: string): Mold {
  const reads = readForm(boxes), out: Mold = {};
  boxes.forEach((b, i) => {
    const says = printedAs(b), v = (values[b.name] ?? "").trim(), m: MoldBox = { by: [by], ...(says ? { l: says } : {}), ...(b.heading ? { h: b.heading.slice(0, 90) } : {}) };
    if (b.kind === "check" || b.kind === "radio") { if (!v || UNTICKED.test(v)) { m.e = 1; } else m.t = 1; if (reads[i].concept === "entity_type") m.m = [`entity_type|${reads[i].pick}${reads[i].option ? ":" + reads[i].option : ""}`]; out[b.name] = m; return; }
    if (!v) { m.e = 1; out[b.name] = m; return; }
    const all = parts(heldBy(v, b, onFile), b), first = named(all, b, readAs(reads[i])), holds = first.length < all.length ? [...first, ...all.filter(h => !first.includes(h))] : all;
    if (holds.length && /^\d{6,}$/.test(v) && CONCEPTS[holds[0].split("|")[0] as Concept].kind !== "number") m.f = "digits";
    if (holds.length) m.m = holds; else m.q = true;
    out[b.name] = m;
  });
  return out;
}

/** A new copy merged into the mold: what both allow stays; a box the new copy contradicts keeps its meaning until as many
    copies are against it as for it, and then takes theirs. The same rule as form_mold_learn in the database. */
export function merge(had: Mold | null | undefined, now: Mold): Mold {
  const out: Mold = { ...(had ?? {}) };
  for (const [name, n] of Object.entries(now)) {
    const h = out[name];
    if (!h) { out[name] = n; continue; }
    // the only business that taught this box, filing it again: its newer copy is its correction
    if (h.by.length === 1 && n.by.length === 1 && h.by[0] === n.by[0]) { out[name] = n.m || n.q || n.t || (!h.m && !h.q && !h.t) ? { ...n, ...(n.l ?? h.l ? { l: n.l ?? h.l } : {}), ...(n.h ?? h.h ? { h: n.h ?? h.h } : {}) } : h; continue; }
    const by = n.by.filter(w => !h.by.includes(w)), t = (h.t ?? 0) + (n.t ?? 0), e = (h.e ?? 0) + (n.e ?? 0), keep = { ...(h.l ?? n.l ? { l: h.l ?? n.l } : {}), ...(h.h ?? n.h ? { h: h.h ?? n.h } : {}), ...(h.f ?? n.f ? { f: h.f ?? n.f } : {}), ...(t ? { t } : {}), ...(e ? { e } : {}) };
    // left empty on this copy: nothing learned about what it holds
    if (!n.m && !n.q) { out[name] = { ...h, ...keep, ...(h.m || h.q ? {} : { by: [...h.by, ...by] }) }; continue; }
    if (!h.m && !h.q) { out[name] = { ...n, ...keep }; continue; }
    const both = h.m && n.m ? h.m.filter(x => n.m!.includes(x)) : [];
    if (both.length || (h.q && n.q)) out[name] = { ...keep, ...(both.length ? { m: both } : { q: true as const }), by: [...h.by, ...by], ...(h.no ? { no: h.no } : {}) };
    // a business whose answer matched nothing on file doesn't overturn a meaning by itself, and one that did overturns a question
    else if (h.q && n.m) out[name] = { ...keep, m: n.m, by: n.by };
    else { const no = (h.no ?? 0) + 1; out[name] = no >= h.by.length && n.m ? { ...keep, m: n.m, by: n.by } : { ...h, ...keep, no }; }
  }
  return out;
}

export type Poured = { box: string; tier: "sure" | "confirm" | "ask" | "blank"; value?: string; holds?: Holds; from?: OnFile["from"]; says?: string; why: string; pick?: { value: string; holds: Holds }[] };
/** A new business's copy, started from the mold: each box with its answer, or the question to put to the owner. Two
    copies agreeing, or one that the form's own words agree with, is written; one copy alone is shown to confirm. */
export function pour(mold: Mold, boxes: BoxSeen[], onFile: Map<Concept, OnFile>, trust = 2): Poured[] {
  const reads = readForm(boxes);
  return boxes.map((b, i): Poured | null => {
    const m = mold[b.name]; if (!m) return null;
    const says = m.l ?? printedAs(b), base = { box: b.name, says };
    // a tick is the job's to decide: the copies only say what every one of them did
    if (b.kind === "check" || b.kind === "radio") return m.m ? null : m.t && !m.e && m.by.length >= trust ? { ...base, tier: "confirm", value: "Yes", why: `ticked on all ${m.by.length} copies so far` } : !m.t && (m.e ?? 0) >= trust ? { ...base, tier: "blank", why: `not ticked on ${m.e} copies` } : null;
    if (m.q) return { ...base, tier: "ask", why: "only this form asks it" };
    if (!m.m) return m.e ? { ...base, tier: "blank", why: m.e > 1 ? `left empty on ${m.e} copies` : "left empty on the last copy" } : null;
    const open = m.m.flatMap(h => { const [c, p] = h.split("|") as [Concept, string], f = onFile.get(c); if (!f || f.others?.length) return []; const v0 = shaped(c, p, f.value, m.f ? { ...b, max: undefined } : b), v = m.f ? digits(v0) : v0; return v && (!b.max || v.length <= b.max) ? [{ value: v, holds: h, from: f.from }] : []; });
    if (!open.length) return { ...base, holds: m.m[0], tier: "ask", why: "not on file yet" };
    const other = otherKind(open[0].holds, onFile.get(open[0].holds.split("|")[0] as Concept)?.value ?? "", says); if (other) return { ...base, holds: open[0].holds, tier: "blank", why: other };
    const answers = new Set(open.map(o => flat(o.value))), agree = m.by.length - (m.no ?? 0), read = readAs(reads[i]);
    // every meaning still open has the same answer for this business: whichever the form means, that is what goes in it
    if (answers.size === 1) { const good = agree >= trust || (!(m.no ?? 0) && m.m.some(h => read.includes(h))); return { ...base, holds: open[0].holds, value: open[0].value, from: open[0].from, tier: good && open.length === m.m.length ? "sure" : "confirm", why: m.by.length > 1 ? `the same on ${m.by.length} businesses' copies` : good ? "the last copy and the form's own words agree" : "the same as on the last copy" }; }
    // two still open, and this business answers them differently. The copies allow both; the form's own words, read by
    // rule, settle it when they name one of them, and otherwise what they lean to is offered, never written alone
    const pickList = open.map(o => ({ value: o.value, holds: o.holds })), said = open.filter(o => read.includes(o.holds));
    if (said.length === 1 && !(m.no ?? 0)) return { ...base, holds: said[0].holds, value: said[0].value, from: said[0].from, tier: PEOPLE.test(said[0].holds) || m.e ? "confirm" : "sure", why: "the copies allow it and the form's own words say it", pick: pickList };
    const lean = named(open.map(o => o.holds), b), best = open.find(o => o.holds === lean[0])!;
    return { ...base, ...(lean.length < open.length ? { holds: best.holds, value: best.value, from: best.from, tier: "confirm" as const } : { tier: "ask" as const }), why: "the copies so far can't say which", pick: pickList };
  }).filter((x): x is Poured => !!x);
}

/** One box of the copy as Odelia's reader drafted it (./draft.ts), with what the mold adds. */
export type Boxed = { box: string; tier: "sure" | "confirm" | "ask" | "blank"; value?: string; from?: OnFile["from"]; why: string; pick?: Poured["pick"]; asks?: string };
/** The reader's draft with the mold over it. The copies know the form better than its words do, so theirs wins; where
    only one copy says so and the reader reads the box otherwise, both are shown and the owner's yes decides. */
export function overlay<T extends Boxed>(draft: T[], poured: Poured[], copies: number): T[] {
  const by = new Map(poured.map(p => [p.box, p]));
  return draft.map((d): T => {
    const p = by.get(d.box); if (!p) return d;
    const same = !!d.value && !!p.value && flat(d.value) === flat(p.value), says = p.says && !d.asks ? { asks: p.says } : {};
    if (p.tier === "sure") return { ...d, ...says, tier: "sure", value: p.value, from: p.from, why: p.why };
    if (p.tier === "confirm") return { ...d, ...says, tier: same && d.tier === "sure" ? "sure" : "confirm", value: p.value, from: p.from, why: same ? `${p.why}, and its own words say so` : p.why, ...(p.pick ? { pick: p.pick } : {}) };
    // the copies leave two answers open: the one its own words were read as is offered with the other beside it
    if (p.tier === "ask" && p.pick) { const read = d.value && p.pick.some(x => flat(x.value) === flat(d.value!)); return { ...d, ...says, tier: read ? "confirm" : "ask", value: read ? d.value : undefined, why: p.why, pick: p.pick }; }
    if (p.tier === "ask") return d.value && p.why === "only this form asks it" ? { ...d, ...says, tier: "confirm" } : { ...d, ...says, tier: "ask", value: undefined, why: p.why };
    // left empty before: on one copy it may be that business's own case, so what is on file is offered; on more, it stays empty
    return d.value && copies < 2 && !/kind of entity|a company|a person/.test(p.why) ? { ...d, ...says, tier: "confirm", why: `${d.why}; the last copy left it empty` } : { ...d, ...says, tier: "blank", value: undefined, why: p.why };
  });
}

/* ------------------------------------------------------------------ from one form to another */

const key = (s: string | undefined) => words(s).join(" ");
/** How alike two boxes' words are: 1 the same words, 0 none in common. */
const alike = (a: string, b: string) => { if (!a || !b) return 0; if (a === b) return 1; const x = new Set(a.split(" ")), y = new Set(b.split(" ")), n = [...x].filter(w => y.has(w)).length; return n / (x.size + y.size - n); };

/** The mold of a new edition, from the old one's: a box keeps its meaning where the new form still says the same there.
    A box that only kept its name while its words changed is left to be read again. */
export function carry(old: Mold, boxes: BoxSeen[]): { mold: Mold; kept: number; read_again: string[] } {
  const out: Mold = {}, again: string[] = [], used = new Set<string>();
  const L = (m: MoldBox) => key(m.l), H = (m: MoldBox) => key(m.h);
  const olds = Object.entries(old);
  boxes.forEach((b, i) => {
    const says = key(phraseOf(b).text), head = key(b.heading), same = old[b.name];
    if (same && !used.has(b.name) && (L(same) === says || alike(L(same), says) >= .6)) { used.add(b.name); out[b.name] = { ...same, l: printedAs(b) || same.l }; return; }
    // the box moved to another name: the same words under the same heading, once on each side
    const twins = says ? olds.filter(([n, m]) => !used.has(n) && !(n in out) && L(m) === says && H(m) === head) : [];
    if (twins.length === 1 && boxes.filter((x, j) => j !== i && key(phraseOf(x).text) === says && key(x.heading) === head).length === 0) { used.add(twins[0][0]); out[b.name] = { ...twins[0][1] }; return; }
    again.push(b.name);
  });
  return { mold: out, kept: Object.keys(out).length, read_again: again };
}

/** What a box's words meant on every form so far: words, with the heading when the words alone say nobody's, to a
    meaning and how many forms it held on. */
export type Phrases = Record<string, Record<Holds, number>>;
/** The words a phrase is kept by. A bare "City" or "Name" means nothing without whose it is: its heading goes with it. */
export const phraseKey = (says: string, heading?: string): string | null => {
  const k = key(says); if (!k || k.length < 3 || (/\bname\b/.test(k) && /\btitle\b/.test(k)) || /\bif\b|per shift|\bnot\b/i.test(says)) return null;
  const bare = /^(name|address|street|city|state|zip|phone|email|fax|title|date|first|last|country|suite|city state zip|state zip|street address)$/.test(k);
  const h = key(heading); return bare ? (h ? `${h} > ${k}` : null) : k;
};
export function addPhrases(to: Phrases, mold: Mold): Phrases {
  const seen = new Set<string>();
  for (const m of Object.values(mold)) {
    if (!m.m || m.m.length !== 1 || (m.no ?? 0) >= m.by.length || m.m[0].startsWith("entity_type|check")) continue;
    const k = phraseKey(m.l ?? "", m.h); if (!k || seen.has(k + m.m[0])) continue;
    seen.add(k + m.m[0]); (to[k] ??= {})[m.m[0]] = (to[k][m.m[0]] ?? 0) + 1;
  }
  return to;
}
/** What the words have meant, when they have meant one thing: on `least` forms, and on nine in ten of those that have them. */
export function phraseSays(p: Phrases, box: BoxSeen, least = 2): { holds: Holds; forms: number } | null {
  const k = phraseKey(phraseOf(box).text, box.heading), had = k ? p[k] : undefined; if (!had) return null;
  const all = Object.values(had).reduce((a, n) => a + n, 0), [holds, n] = Object.entries(had).sort((a, b) => b[1] - a[1])[0];
  return n >= least && n / all >= .9 ? { holds, forms: n } : null;
}

/** A form nobody filed, with what the same words held on other forms added to the reader's draft. A box her rules read and
    the words agree on is written; one only the words answer is offered for the owner's yes; the same words on two boxes of
    one form (owner 1, owner 2) can't both be the business's one answer, so neither is touched. */
export function withWords<T extends Boxed>(draft: T[], boxes: BoxSeen[], reads: { concept: Concept | null; pick: string }[], onFile: Map<Concept, OnFile>, p: Phrases): T[] {
  const keyOf = (x: BoxSeen) => phraseKey(phraseOf(x).text, x.heading) ?? "", times = new Map<string, number>();
  for (const x of boxes) times.set(keyOf(x), (times.get(keyOf(x)) ?? 0) + 1);
  return draft.map((d, i): T => {
    const x = boxes[i]; if (x.kind === "check" || x.kind === "radio" || d.tier === "sure" || d.tier === "blank" || times.get(keyOf(x)) !== 1) return d;
    const says = phraseSays(p, x); if (!says || /second (line|person)|signature|disagree|two answers|split across/.test(d.why)) return d;
    const read = reads[i]?.concept ? `${reads[i].concept}|${reads[i].pick === "date" ? "" : reads[i].pick}` : "", on = `the same words held it on ${says.forms} other forms`;
    if (d.tier === "confirm") return read === says.holds ? { ...d, tier: "sure", why: `${d.why.split(";")[0]}; ${on}` } : d;
    const r = pour({ [d.box]: { m: [says.holds], by: ["a", "b"] } }, [x], onFile)[0]; if (!r?.value) return d;
    return { ...d, tier: "confirm", value: r.value, from: r.from, why: on };
  });
}
