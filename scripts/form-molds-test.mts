// What Odelia learns from a filled copy of an agency's PDF (src/forms/formMold.ts), measured on every form Placetta mapped
// by hand. The hand-checked map plays the business's approved copy; the mold never sees the map, only the filled boxes.
//   npm run test:molds                 fails when any number falls under what docs/eval-molds.json holds
//   npm run test:molds -- --write      writes docs/eval-molds.json
//   npm run test:molds -- --show 40    prints that many of the boxes she would get wrong
//   npm run test:molds -- --draw irs-fss4   writes scripts/seo/ontology-form.json: page 1 of that form, where its words and boxes
//                                      stand, and which answers the third business finds in place (the picture on /permission-ontology)
// Three businesses with nothing in common file each form, one after another:
//   the same form     the second and the third start from what the copies before theirs taught
//   a form never seen  each form held out, read with what the other forms' copies taught about its words
//   a new edition     last year's paper filled once, then this year's (the five forms agencies revised by December 2026)
import { readFileSync, writeFileSync } from "node:fs";
import { FORMS, type OfficialForm } from "../src/forms/registry.ts";
import { MAPS } from "../src/forms/maps/index.ts";
import { linesOf, valuesOf } from "../src/forms/fill.ts";
import { traced } from "../src/forms/coded.ts";
import type { FormMap } from "../src/forms/boxes.ts";
import { addressProblems } from "../src/forms/addressCheck.ts";
import { conceptOf, phraseOf, train, type BoxSeen, type Concept } from "../src/forms/meaning.ts";
import { draftForm, type OnFile } from "../src/forms/draft.ts";
import { addPhrases, carry, heldBy, merge, moldOf, overlay, pour, withWords, type Mold, type Phrases } from "../src/forms/formMold.ts";
import type { Field } from "../src/model.ts";
import { placeOf, sample } from "./forms-samples.mts";
import { examplesOf, taught, type Taught } from "./forms-taught.mts";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const argv = process.argv.slice(2), SHOW = argv.includes("--show") ? Number(argv[argv.indexOf("--show") + 1]) : 0;
const OUT = "docs/eval-molds.json", DRAW = argv.includes("--draw") ? argv[argv.indexOf("--draw") + 1] : "";

/* ------------------------------------------------ three businesses with nothing in common */
type Biz = Partial<Record<Concept, string>>;
const biz = (k: 1 | 2 | 3, where: string): Biz => {
  const p = placeOf(where), at = (street: string, suite: string) => `${street}, ${suite}, ${p.city}, ${p.st} ${p.zip}`;
  // one: a shop whose owner is also its contact and signs for it, mail to the store. two and three: not so
  if (k === 1) return { legal_name: "Lotus Tea House LLC", dba: "Lotus Tea", ein: "93-4567890", entity_type: "LLC", formation_state: p.st, formation_date: "03/14/2026", address: at(p.street, p.suite), mailing: at(p.street, p.suite), phone: "(408) 555-0142", email: "mei.chen@lotusteahouse.com",
    fax: "(408) 555-0199", website: "www.lotusteahouse.com", contact: "Mei Chen", contact_phone: "(408) 555-0142", contact_email: "mei.chen@lotusteahouse.com", contact_title: "Managing Member", signer: "Mei Chen", signer_title: "Managing Member", owner: "Mei Chen", owner_title: "Managing Member",
    owner_address: `52 Alder Ct, ${p.city}, ${p.st} ${p.zip}`, owner_phone: "(408) 555-0142", owner_email: "mei.chen@lotusteahouse.com", agent: "Mei Chen", agent_address: at(p.street, p.suite), naics: "722515", description: "Tea house serving milk tea and pastries", employees: "8", square_feet: "1450", seats: "24", hours: "10:00 AM to 9:00 PM daily", opening_date: "11/02/2026", county: p.county, first_payroll: "11/13/2026" };
  if (k === 2) return { legal_name: "Harbor Noodle Group LLC", dba: "Harbor Noodle Bar", ein: "88-1204467", entity_type: "LLC", formation_state: "DE", formation_date: "07/30/2025", address: at("88 Harbor Rd", "Unit 7"), mailing: "410 Commerce St, Suite 900, Reno, NV 89501", phone: "(312) 555-0110", email: "hello@harbornoodle.com",
    fax: "(312) 555-0117", website: "harbornoodle.com", contact: "Priya Nair", contact_phone: "(312) 555-0163", contact_email: "priya@harbornoodle.com", contact_title: "Operations Director", signer: "Daniel Ortiz", signer_title: "President", owner: "Daniel Ortiz", owner_title: "President",
    owner_address: "1901 Vista Ave, Evanston, IL 60201", owner_phone: "(312) 555-0188", owner_email: "daniel@harbornoodle.com", agent: "Blue Mesa Registered Agents Inc", agent_address: "7 Capitol Sq, Dover, DE 19901", naics: "722511", description: "Full service noodle restaurant with a bar", employees: "31", square_feet: "3200", seats: "86", hours: "11:00 AM to 11:00 PM daily", opening_date: "01/18/2027", county: p.county, first_payroll: "01/22/2027" };
  return { legal_name: "Fern and Oak Bakery LLC", dba: "Fern Oak", ein: "41-7730925", entity_type: "LLC", formation_state: p.st, formation_date: "10/02/2026", address: at("1406 Willow Ln", "Bay 3"), mailing: "PO Box 77, Salem, OR 97308", phone: "(503) 555-0131", email: "office@fernandoak.com",
    fax: "(503) 555-0139", website: "fernandoak.com", contact: "Tomas Bauer", contact_phone: "(503) 555-0174", contact_email: "tomas@fernandoak.com", contact_title: "Manager", signer: "Tomas Bauer", signer_title: "Manager", owner: "Wren Hollis", owner_title: "Owner",
    owner_address: "33 Garden St, Salem, OR 97301", owner_phone: "(503) 555-0152", owner_email: "wren@fernandoak.com", agent: "Wren Hollis", agent_address: "33 Garden St, Salem, OR 97301", naics: "311811", description: "Bakery making bread and cakes for the counter", employees: "5", square_feet: "980", seats: "12", hours: "7:00 AM to 3:00 PM daily", opening_date: "02/06/2027", county: p.county, first_payroll: "02/12/2027" };
};
// a line only this form asks has one meaning too: the person it names is the owner on every copy, its phone the business's
const NAMES: [RegExp, (b: Biz) => string][] = [[/Lotus Tea House LLC|Lotus Tea House(?! LLC)/g, b => b.legal_name!], [/Lotus Tea/g, b => b.dba!], [/Mei Chen|Lin Wei/g, b => b.owner!], [/(?:mei\.chen|lin\.wei)@lotusteahouse\.com/g, b => b.email!], [/\(408\) 555-01(?:42|87)/g, b => b.phone!], [/93-4567890/g, b => b.ein!]];
/** The filing's answers, line by line, as this business gives them. */
function fieldsOf(f: OfficialForm, k: 1 | 2 | 3): Field[] {
  const b = biz(k, f.where), lines = [...f.fields, ...(MAPS[f.id]?.lines ?? []).map((l: { id: string; en: string }) => ({ id: l.id, line: "", label: { en: l.en, zh: "" } })).filter((l: { id: string }) => !f.fields.some(q => q.id === l.id))];
  return lines.map(l => { const c = !l.options ? conceptOf(l.id, l.label.en) : null; let v = c ? b[c]! : sample(f, l as never, k === 2 ? "b" : "a"); if (!c) { const p = placeOf(f.where); v = v.replace(`${p.street}, ${p.suite}, ${p.city}, ${p.st} ${p.zip}`, b.address!).replace(`${p.street}, ${p.suite}`, b.address!.split(", ").slice(0, 2).join(", ")).replace(/^www\.lotusteahouse\.com$/, b.website!); for (const [re, to] of NAMES) v = v.replace(re, to(b)); } return { id: l.id, label: l.label, value: v } as unknown as Field; });
}
/** What the hand-checked map writes, box by box: the approved copy. */
function copyOf(c: Taught, k: 1 | 2 | 3): Record<string, string> {
  const f = FORMS.find(x => x.id === MAPS[c.form].form)!, values = valuesOf(fieldsOf(f, k)); for (const p of addressProblems(f.id, values)) delete values[p.field];
  const out: Record<string, string> = {};
  for (const w of linesOf(c.form, values)) { if (w.kind === "draw") continue; const v = w.kind === "check" ? "Yes" : w.v, n = w.kind === "radio" ? `${w.name}=${w.v}` : w.name; out[n] = v; }
  return out;
}
const onFileOf = (b: Biz): Map<Concept, OnFile> => new Map(Object.entries(b).map(([c, v]) => [c as Concept, { concept: c as Concept, value: v!, from: { en: "Your business profile", zh: "您的企业资料" } }]));
const flat = (s: string) => s.normalize("NFKC").replace(/[\s.,#\-/()]+/g, " ").trim().toLowerCase();
const textBoxes = (c: Taught) => c.reads.map(r => r.box).filter(b => b.kind === "box" || b.kind === "choice");

type Tally = { boxes: number; on_file: number; on_file_right: number; on_file_yes: number; written: number; right: number; confirm: number; confirm_right: number; asked: number; choice: number; nothing: number; false_fill: number };
const tally = (): Tally => ({ boxes: 0, on_file: 0, on_file_right: 0, on_file_yes: 0, written: 0, right: 0, confirm: 0, confirm_right: 0, asked: 0, choice: 0, nothing: 0, false_fill: 0 });
const wrongs: string[] = [];
type Out = { box: string; tier: string; value?: string; why: string; pick?: { value: string }[] };
/** What she puts in each box against what the business's approved copy holds there. */
function score(t: Tally, form: string, boxes: BoxSeen[], got: Out[], want: Record<string, string>, tag: string, onFile: Map<Concept, OnFile>) {
  const by = new Map(got.map(g => [g.box, g]));
  for (const b of boxes) {
    const w = want[b.name] ?? "", g = by.get(b.name);
    if (!w) { if (g?.value && g.tier === "sure") { t.written++; t.false_fill++; wrongs.push(`${tag}\t${form}\t${b.name.split(".").pop()}\tthe copy leaves it empty\tshe wrote ${g.value}\t${g.why}`); } continue; }
    t.boxes++; const has = heldBy(w, b, onFile).length > 0; if (has) t.on_file++;
    if (!g || g.tier === "blank") { t.nothing++; continue; }
    if (process.env.MISSED && tag === "today, unseen" && has && (g.tier === "ask")) console.log(`MISS\t${form}\t${b.name.split(".").pop()}\t${phraseOf(b).text.slice(0, 70)}\t${(b.heading ?? "").slice(0, 40)}\t${heldBy(w, b, onFile).join(",")}\t${g.why.slice(0, 80)}`);
    if (g.tier === "ask") { if (g.pick?.some(p => flat(p.value) === flat(w))) t.choice++; else t.asked++; continue; }
    const ok = flat(g.value ?? "") === flat(w);
    if (has && ok) { if (g.tier === "sure") t.on_file_right++; else t.on_file_yes++; }
    if (g.tier === "sure") { t.written++; if (ok) t.right++; else wrongs.push(`${tag}\t${form}\t${b.name.split(".").pop()}\tthe copy holds ${w}\tshe wrote ${g.value}\t${g.why}`); } else { t.confirm++; if (ok) t.confirm_right++; else if (process.env.CONFIRMS) wrongs.push(`${tag} confirm\t${form}\t${b.name.split(".").pop()}\tthe copy holds ${w}\tshe offers ${g.value}\t${g.why}`); }
  }
}
/** A fixed shuffle, so the curve's order isn't the alphabet's. */
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const say = (t: Tally) => ({ ...t, written_right_pct: pct(t.right, t.written), on_file_done_pct: pct(t.on_file_right, t.on_file), on_file_done_or_one_yes_pct: pct(t.on_file_right + t.on_file_yes, t.on_file) });

/** Page 1 of a form as the site draws it: its printed words as bars, its boxes, and for each box whether the third business's
 *  answer was already known, and written right without the mold and with it. Nothing of any business is in it. */
async function draw(c: Taught, text: BoxSeen[], before: Out[], after: Out[], want: Record<string, string>) {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(`public/forms/${MAPS[c.form].pdf}`)), verbosity: 0 }).promise, page = await doc.getPage(1), [x0, y0, x1, y1] = page.view, r = Math.round;
  const done = (o: Out[], b: BoxSeen) => { const g = o.find(x => x.box === b.name); return !!g && g.tier === "sure" && flat(g.value ?? "") === flat(want[b.name]); }, known = new Map(text.filter(b => want[b.name] && heldBy(want[b.name], b, fileOf(c, 3)).length).map(b => [b.name, done(after, b) ? done(before, b) ? 1 : 2 : 3]));
  const boxes = (await page.getAnnotations()).filter((a: any) => a.subtype === "Widget" && a.fieldName && !a.pushButton).map((a: any) => [r(a.rect[0] - x0), r(y1 - a.rect[3]), r(a.rect[2] - a.rect[0]), r(a.rect[3] - a.rect[1]), known.get(a.fieldName) ?? 0]).filter((b: number[]) => b[2] > 2 && b[3] > 2);
  const words = ((await page.getTextContent()).items as any[]).filter(i => i.str?.trim() && i.width > 2).map(i => [r(i.transform[4] - x0), r(y1 - i.transform[5]), r(i.width), r(Math.hypot(i.transform[2], i.transform[3]))]);
  const n = (k: number[]) => boxes.filter((b: number[]) => k.includes(b[4])).length, all = { form: c.form, page: [r(x1 - x0), r(y1 - y0)], known: n([1, 2, 3]), before: n([1]), after: n([1, 2]), words, boxes };
  console.log(`${c.form.padEnd(22)} page 1: ${boxes.length} boxes, ${words.length} words; of ${all.known} answers known, ${all.before} in place before and ${all.after} with the mold`);
  if (DRAW !== "all") writeFileSync("scripts/seo/ontology-form.json", JSON.stringify(all) + "\n");
}

/* ------------------------------------------------ the merge, as the database does it (supabase/tests/form_molds.sql) */
const sorted = (x: unknown): string => JSON.stringify(x, (_, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
let bad = 0;
for (const c of JSON.parse(readFileSync("scripts/fixtures/mold-merge.json", "utf8")) as { says: string; had: Mold; now: Mold; want: Mold }[]) if (sorted(merge(c.had, c.now)) !== sorted(c.want)) { bad++; console.log(`FAIL merge: ${c.says}: ${sorted(merge(c.had, c.now))}`); }

/* ------------------------------------------------ the runs */
const corpus = await taught(), t0 = performance.now();
const copies = new Map(corpus.map(c => [c.form, [copyOf(c, 1), copyOf(c, 2), copyOf(c, 3)] as const]));
const fileOf = (c: Taught, k: 1 | 2 | 3) => onFileOf(biz(k, FORMS.find(x => x.id === MAPS[c.form].form)!.where));

// the same form: today's way (what an owner confirmed on the first copy is shown to confirm on the second), and the mold
const today2 = tally(), today3 = tally(), mold2 = tally(), mold3 = tally(), molds = new Map<string, Mold>();
let pourMs = 0, pours = 0;
for (const c of corpus) {
  const boxes = c.reads.map(r => r.box), text = textBoxes(c), nb = train(examplesOf(corpus, c.form)), [v1, v2, v3] = copies.get(c.form)!;
  // today: only a box her reader read, she wrote and the owner confirmed is kept
  const known = new Map<string, { concept: Concept; pick: string; by: number }>();
  const first = draftForm(boxes, fileOf(c, 1), nb, "en"); for (const b of first.boxes) if (b.value && v1[b.box] && flat(b.value) === flat(v1[b.box])) { const r = first.readings.get(b.box)!; known.set(b.box, { concept: r.concept!, pick: r.option ? `${r.pick}:${r.option}` : r.pick, by: 1 }); }
  score(today2, c.form, text, draftForm(boxes, fileOf(c, 2), nb, "en", known).boxes, v2, "today, 2nd", fileOf(c, 2));
  const second = draftForm(boxes, fileOf(c, 2), nb, "en", known); for (const b of second.boxes) if (b.value && v2[b.box] && flat(b.value) === flat(v2[b.box])) { const r = second.readings.get(b.box)!, k = known.get(b.box); known.set(b.box, { concept: r.concept!, pick: r.option ? `${r.pick}:${r.option}` : r.pick, by: k ? 2 : 1 }); }
  const plain3 = draftForm(boxes, fileOf(c, 3), nb, "en", known).boxes; score(today3, c.form, text, plain3, v3, "today, 3rd", fileOf(c, 3));
  const m1 = moldOf(boxes, v1, fileOf(c, 1), "w1"); let s = performance.now(); const p2 = overlay(draftForm(boxes, fileOf(c, 2), nb, "en").boxes, pour(m1, boxes, fileOf(c, 2)), 1); pourMs += performance.now() - s; pours++;
  score(mold2, c.form, text, p2, v2, "mold, 2nd", fileOf(c, 2));
  const m2 = merge(m1, moldOf(boxes, v2, fileOf(c, 2), "w2")); s = performance.now(); const p3 = overlay(draftForm(boxes, fileOf(c, 3), nb, "en").boxes, pour(m2, boxes, fileOf(c, 3)), 2); pourMs += performance.now() - s; pours++;
  score(mold3, c.form, text, p3, v3, "mold, 3rd", fileOf(c, 3));
  if (DRAW && (DRAW === c.form || DRAW === "all")) await draw(c, text, plain3, p3, v3);
  molds.set(c.form, merge(m2, moldOf(boxes, v3, fileOf(c, 3), "w3")));
}

if (DRAW) process.exit(0);

// a form never seen: today's two readers, and with what the other forms' copies taught about its words
const unseenToday = tally(), unseen = tally(), curve: { forms: number; written: number; right_pct: number; done_pct: number; done_or_one_yes_pct: number }[] = [];
const withPhrases = (boxes: BoxSeen[], onFile: Map<Concept, OnFile>, d: ReturnType<typeof draftForm>, p: Phrases): Out[] => withWords(d.boxes, boxes, boxes.map(b => d.readings.get(b.name)!), onFile, p);
const alone = new Map(corpus.map(c => { const boxes = c.reads.map(r => r.box), nb = train(examplesOf(corpus, c.form)); return [c.form, { boxes, nb, file: fileOf(c, 2), d: draftForm(boxes, fileOf(c, 2), nb, "en") }]; }));
/** Every form held out in turn, read with what the forms in `from` taught (never the same agency form's own copies). */
const heldOut = (from: string[], tag: string, t = tally()) => { for (const c of corpus) { const { boxes, nb, file, d } = alone.get(c.form)!, p: Phrases = {}; for (const f of from) if (MAPS[f].form !== MAPS[c.form].form) addPhrases(p, molds.get(f)!); score(t, c.form, textBoxes(c), from.length ? withPhrases(boxes, file, d, p) : d.boxes, copies.get(c.form)![1], tag, file); } return t; };
heldOut([], "today, unseen", unseenToday); heldOut([...molds.keys()], "unseen", unseen);

// a new edition: last year's paper filled by one business and by two, then this year's started from what those taught
const editions = JSON.parse(readFileSync("scripts/fixtures/editions.json", "utf8")) as Record<string, { map: FormMap; boxes: { key: string; box: BoxSeen }[] }>;
const edToday = tally(), ed1 = tally(), ed2 = tally(); let edBoxes = 0, edKept = 0;
for (const [form, was] of Object.entries(editions)) {
  const c = corpus.find(x => x.form === form)!, f = FORMS.find(x => x.id === MAPS[form].form)!, oldBoxes = was.boxes.map(b => b.box), boxes = c.reads.map(r => r.box), nb = train(examplesOf(corpus, form));
  const oldCopy = (k: 1 | 2) => { const values = valuesOf(fieldsOf(f, k)), out: Record<string, string> = {}; for (const w of traced({ map: was.map }, values)) if (w.kind !== "draw") out[w.kind === "radio" ? `${w.name}=${w.v}` : w.name] = w.kind === "check" ? "Yes" : w.v; return out; };
  const m1 = moldOf(oldBoxes, oldCopy(1), fileOf(c, 1), "w1"), m2 = merge(m1, moldOf(oldBoxes, oldCopy(2), fileOf(c, 2), "w2")), want = copies.get(form)![2], file = fileOf(c, 3);
  score(edToday, form, textBoxes(c), draftForm(boxes, file, nb, "en").boxes, want, "today, new edition", file);
  const c1 = carry(m1, boxes), c2 = carry(m2, boxes); edBoxes += boxes.length; edKept += c2.kept;
  const dn = draftForm(boxes, file, nb, "en").boxes; score(ed1, form, textBoxes(c), overlay(dn, pour(c1.mold, boxes, file), 1), want, "edition, one copy", file); score(ed2, form, textBoxes(c), overlay(dn, pour(c2.mold, boxes, file), 2), want, "edition, two copies", file);
}
// the learning curve: a form never seen, after the copies of 0, 10, 25, 50 and all the other forms taught their words
const order = corpus.map(c => c.form).sort((a, b) => hash(a) - hash(b));
for (const n of [0, 10, 25, 50, order.length]) { const t = heldOut(order.slice(0, n), "curve"); curve.push({ forms: n, written: t.written, right_pct: pct(t.right, t.written), done_pct: pct(t.on_file_right, t.on_file), done_or_one_yes_pct: pct(t.on_file_right + t.on_file_yes, t.on_file) }); }
const ms = performance.now() - t0;
const report = { built: new Date().toISOString().slice(0, 10), forms: corpus.length,
  what: "Three businesses with nothing in common file every form Placetta mapped by hand, one after another; the map plays each one's approved copy and the template sees only the filled boxes. on_file: boxes whose answer the business had already given. done: written by herself and right; or_one_yes: with the ones she offers for the owner's yes.",
  same_form: { second_business: { today: say(today2), with_molds: say(mold2) }, third_business: { today: say(today3), with_molds: say(mold3) } }, new_edition: { forms: Object.keys(editions).length, boxes: edBoxes, kept_from_the_old: edKept, today: say(edToday), one_copy_of_the_old: say(ed1), two_copies_of_the_old: say(ed2) },
  a_form_never_seen: { today: say(unseenToday), with_what_other_forms_taught: say(unseen), after_how_many_forms: curve }, ms_to_pour_a_form: Math.round((pourMs / pours) * 100) / 100 };
if (argv.includes("--json") || SHOW) console.log(JSON.stringify(report, null, 1));
if (SHOW) for (const w of wrongs.filter(w => !w.startsWith("today")).slice(0, SHOW)) console.log(w.slice(0, 260));
if (argv.includes("--write")) writeFileSync(OUT, JSON.stringify(report, null, 1) + "\n");
const line = (n: string, t: Tally) => console.log(`${n.padEnd(46)} wrote ${String(t.written).padStart(4)}, ${pct(t.right, t.written)}% right; of ${t.on_file} answers on file: ${pct(t.on_file_right, t.on_file)}% done, ${pct(t.on_file_right + t.on_file_yes, t.on_file)}% with one yes`);
line("the second business, before", today2); line("the second business, from the first's copy", mold2); line("the third business, before", today3); line("the third business, from two copies", mold3);
line("a new edition, before", edToday); line("a new edition, from two copies of the old", ed2); line("a form never seen, before", unseenToday); line("a form never seen, with the others' words", unseen);
// what docs/eval-molds.json holds is the floor: a change that makes any of it worse says so here
const had = JSON.parse(readFileSync(OUT, "utf8")) as typeof report; let low = bad;
const hold = (n: string, now: number, was: number, slack = .5) => { if (now < was - slack) { low++; console.log(`FAIL ${n}: ${now}, was ${was}`); } };
for (const [n, now, was] of [["second business", report.same_form.second_business.with_molds, had.same_form.second_business.with_molds], ["third business", report.same_form.third_business.with_molds, had.same_form.third_business.with_molds], ["new edition", report.new_edition.two_copies_of_the_old, had.new_edition.two_copies_of_the_old], ["never seen", report.a_form_never_seen.with_what_other_forms_taught, had.a_form_never_seen.with_what_other_forms_taught]] as const) { hold(`${n}: right`, now.written_right_pct, was.written_right_pct); hold(`${n}: done`, now.on_file_done_pct, was.on_file_done_pct); hold(`${n}: done or one yes`, now.on_file_done_or_one_yes_pct, was.on_file_done_or_one_yes_pct); }
hold("the third business: right, whatever the file says", report.same_form.third_business.with_molds.written_right_pct, 99, 0);
console.log(low ? `\n${low} worse than docs/eval-molds.json` : `\nholds (${Math.round(ms / 1000)} s; ${report.ms_to_pour_a_form} ms to start a form from its template)`); process.exit(low ? 1 : 0);
