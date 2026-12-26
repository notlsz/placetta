// Teaches Odelia what the boxes on an agency's form mean, from every form Placetta has mapped by hand (src/forms/maps),
// and measures how well that holds on forms she has never seen (src/forms/meaning.ts).
//   npm run forms:learn                writes src/forms/learned.json from every map
//   npm run forms:learn -- --check     fails when learned.json is not what the maps teach today (in test:new-forms)
//   npm run forms:learn -- --eval      leave-one-form-out: each form drafted by a model that never saw it, scored
//                                            box by box against its hand-checked map; writes docs/eval-forms.json
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { MAPS } from "../src/forms/maps/index.ts";
import { FORMS } from "../src/forms/registry.ts";
import { pageWords, type PageBox } from "../src/forms/pageWords.ts";
import { conceptOf, guess, NONE, pickOf, readForm, train, type BoxSeen, type Example, type Model } from "../src/forms/meaning.ts";

const root = new URL(`file://${process.cwd()}/`);
const OUT = new URL("src/forms/learned.json", root);

const mode = process.argv[2] ?? "";

type Read = PageBox;

/** Every box of a PDF as Odelia reads it (./src/forms/pageWords.ts), headings included; HEADINGS=0 reads without them. */
async function readPdf(file: string): Promise<Read[]> {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: 0 }).promise;
  const out = await pageWords(doc);
  await (doc as any).cleanup?.();
  return process.env.HEADINGS === "0" ? out.map(r => ({ ...r, box: { ...r.box, heading: undefined } })) : out;
}

/** What the hand-checked map says each box holds: the line's answer and the part of it, keyed like readPdf's boxes. */
function truthOf(formId: string): Map<string, { line: string; cls: string; when?: string }> {
  const m = MAPS[formId], reg = FORMS.find(f => f.id === m.form);
  const label = (id: string) => m.lines?.find(l => l.id === id)?.en ?? reg?.fields.find(q => q.id === id)?.label.en ?? "";
  const t = new Map<string, { line: string; cls: string; when?: string }>();
  for (const [line, boxes] of Object.entries(m.boxes)) {
    const c = conceptOf(line, label(line));
    for (const b of boxes) {
      const key = "text" in b ? b.text : "choice" in b ? b.choice : "check" in b ? b.check : "radio" in b ? `${b.radio}=${b.value}` : null;
      if (!key || t.has(key)) continue;
      const fixedValue = "value" in b && b.value !== undefined && !("radio" in b);
      const isCheck = "check" in b || "radio" in b;
      const p = "pick" in b ? pickOf(b.pick) : "";
      // a tick box for the kind of entity, whatever the map calls its line ("entity", "business_type", "ownership")
      const cc = c ?? (isCheck && "if" in b && ENTITY.test(String(b.if)) ? "entity_type" : null);
      // a box that takes part of a combined answer ("site": "name, address" with pick head) holds a real answer in a
      // shape only that form uses: it is left out of the score, neither right nor wrong
      t.set(key, { line, when: "if" in b ? String(b.if) : undefined, cls: p === null ? SKIP : fixedValue ? NONE : !cc ? `line:${line}` : isCheck ? `${cc}|check` : `${cc}|${p}` });
    }
  }
  return t;
}

const SKIP = "skip";
const ENTITY = /^\^?\(?(llc|l\.?l\.?c|corporation|corp|sole|partnership|general|limited|individual|nonprofit|non-profit|trust|s.?corp|professional)/i;
if (mode === "--one") {
  // one PDF Placetta has no map for, read the way Odelia reads it: what each box means, how sure, and why
  const reads = await readPdf(process.argv[3]);
  const g = readForm(reads.map(r => r.box));
  reads.forEach((r, i) => { const x = g[i]; if (x.concept || process.env.ALL) console.log(`${x.sure ? "SURE " : "ask  "} ${r.box.name.split(".").pop()?.padEnd(18)} ${(x.concept ? `${x.concept}${x.pick ? "|" + x.pick : ""}${x.option ? " " + x.option : ""}` : "-").padEnd(26)} ${x.why.padEnd(28)} [${(r.box.tip ?? "").slice(0, 50)}] {${(r.box.printed ?? "").slice(-70)}}`); });
  process.exit(0);
}
const ids = Object.keys(MAPS).filter(id => existsSync(new URL(`public/forms/${MAPS[id].pdf}`, root))).sort();
const corpus: { form: string; reads: Read[]; truth: ReturnType<typeof truthOf> }[] = [];
for (const id of ids) {
  // a flat form (no boxes) teaches nothing about boxes: its answers are printed at spots
  const reads = await readPdf(new URL(`public/forms/${MAPS[id].pdf}`, root).pathname).catch((e) => { if (process.env.DEBUG) console.error(id, e); return [] as Read[]; });
  if (reads.length) corpus.push({ form: id, reads, truth: truthOf(id) });
}
const examples = (skip?: string): Example[] => corpus.filter(c => c.form !== skip).flatMap(c => c.reads.map(r => ({ form: c.form, box: r.box, cls: c.truth.get(r.key)?.cls ?? NONE })).filter(e => e.cls !== SKIP).map(e => e.cls.startsWith("line:") ? { ...e, cls: NONE } : e));
const stamp = createHash("sha256").update(JSON.stringify(examples())).digest("hex").slice(0, 16);

if (mode === "--dump") {
  for (const c of corpus) for (const r of c.reads) { const t = c.truth.get(r.key)?.cls ?? NONE; if (t !== NONE && t !== SKIP) console.log([c.form, t, r.box.name.split(".").pop(), r.box.tip ?? "", r.box.printed ?? ""].join("\t").slice(0, 260)); }
} else if (mode === "--rules") {
  const same = (a: string, b: string) => { const n = (x: string) => x.replace(/\|date$/, "|").replace(/\|middle$/, "|mi"); return n(a) === n(b); };
  let wrote = 0, right = 0, meant = 0, falseFill = 0, ticks = 0, tickRight = 0;
  const wrongs: string[] = [];
  let agreeW = 0, agreeR = 0, agreeKnown = 0;
  const agreeWrong: string[] = [];
  for (const c of corpus) {
    const g = readForm(c.reads.map(r => r.box));
    const nb = process.env.AGREE ? train(examples(c.form)) : null;
    c.reads.forEach((r, i) => {
      const t = c.truth.get(r.key), truth = t?.cls ?? NONE, x = g[i];
      if (truth === SKIP) return;
      if (x.concept === "entity_type" && x.pick === "check") {
        // a tick box: right when the map ticks it for the business's kind, and leaves it for any other
        if (!t?.when || !x.sure) return;
        ticks++;
        if (new RegExp(t.when, "i").test(x.optionText ?? "") || new RegExp(t.when, "i").test(x.option!.toLowerCase())) tickRight++;
        else if (wrongs.length < 400) wrongs.push(`TICK ${c.form} ${r.box.name.split(".").pop()} option ${x.option}, map ticks it for ${t.when}`);
        return;
      }
      if (truth !== NONE && !truth.startsWith("line:") && !truth.endsWith("|check")) meant++;
      if (!x.sure || !x.concept) return;
      if (x.ifDifferent && truth === NONE) return;
      wrote++;
      const cls = `${x.concept}|${x.pick}`;
      if (nb) {
        const n = guess(nb, r.box);
        if (same(n.cls, cls) || (x.either && same(n.cls, `${x.either}|${x.pick}`))) {
          agreeW++;
          if (same(cls, truth) || (x.either && same(`${x.either}|${x.pick}`, truth))) agreeR++;
          else agreeWrong.push(`${c.form}\t${cls}\tmap: ${truth}\t${r.box.name.split(".").pop()}\t[${(r.box.tip ?? "").slice(0, 50)}]`);
          if (truth !== NONE && !truth.startsWith("line:")) agreeKnown++;
        }
      }
      if (same(cls, truth) || (x.either && same(`${x.either}|${x.pick}`, truth))) right++;
      else { if (truth === NONE) falseFill++; if (wrongs.length < 400) wrongs.push(`${c.form}\t${cls}\tmap: ${truth}\t${x.why}\t${r.box.name.split(".").pop()}\t[${(r.box.tip ?? "").slice(0, 50)}]\t{${(r.box.printed ?? "").slice(-60)}}`); }
    });
  }
  const pct = (a: number, b: number) => b ? Math.round((a / b) * 1000) / 10 : 0;
  if (process.env.AGREE) { console.log(`both readers agree: wrote ${agreeW}, same as the map ${agreeR}, on labeled boxes ${agreeKnown}`); for (const w of agreeWrong) console.log("  AGREE-WRONG", w); }
  const known = wrote - wrongs.filter(w => /map: (none|line:)/.test(w)).length;
  console.log(`on boxes the map gives a shared answer: ${right} of ${known} the same (${pct(right, known)}%)`);
  console.log(`rules: wrote ${wrote}, right ${right} (${pct(right, wrote)}%), covered ${pct(right, meant)}% of ${meant}; ${falseFill} where the map writes nothing. Tick boxes: ${tickRight}/${ticks}`);
  for (const w of wrongs.slice(0, Number(process.env.SHOW ?? 40))) console.log(w);
} else if (mode === "--eval") {
  // Each form held out: the learned reader trained without it, the rule reader run on it, and every box Odelia would
  // write on her own compared with the hand-checked map. "sure": both readers agree (written without asking);
  // "confirm": only the rule reader is sure (written, shown for the owner to confirm). Boxes in the map under a line
  // only that form asks ("line:") or left blank ("none") count against her.
  const same = (a: string, b: string) => { const n = (x: string) => x.replace(/\|date$/, "|").replace(/\|middle$/, "|mi"); return n(a) === n(b); };
  const tally = () => ({ written: 0, same_as_map: 0, written_where_map_names_the_answer: 0, wrong: [] as string[] });
  const sure = tally(), confirm = tally();
  let shared = 0, ticks = 0, tickRight = 0;
  for (const c of corpus) {
    const nb = train(examples(c.form));
    const g = readForm(c.reads.map(r => r.box));
    c.reads.forEach((r, i) => {
      const t = c.truth.get(r.key), truth = t?.cls ?? NONE, x = g[i];
      if (truth === SKIP) return;
      if (x.pick === "check") {
        if (!t?.when || !x.sure) return;
        ticks++;
        if (new RegExp(t.when, "i").test(x.optionText ?? "") || new RegExp(t.when, "i").test(x.option!.toLowerCase())) tickRight++;
        return;
      }
      if (truth !== NONE && !truth.startsWith("line:")) shared++;
      if (!x.sure || !x.concept || (x.ifDifferent && truth === NONE)) return;
      const cls = `${x.concept}|${x.pick}`, n = guess(nb, r.box);
      const both = n.sure >= Number(process.env.AGREE_MIN ?? 0) && (same(n.cls, cls) || (!!x.either && same(n.cls, `${x.either}|${x.pick}`)));
      const k = both ? sure : confirm;
      k.written++;
      if (truth !== NONE && !truth.startsWith("line:")) k.written_where_map_names_the_answer++;
      if (same(cls, truth) || (x.either && same(`${x.either}|${x.pick}`, truth))) k.same_as_map++;
      else k.wrong.push(`${c.form}: box "${r.box.name.split(".").pop()}" (${(r.box.tip ?? r.box.printed ?? "").slice(0, 60)}) read as ${cls}; the map has ${truth}; ${x.why}`);
    });
  }
  const pct = (a: number, b: number) => b ? Math.round((a / b) * 1000) / 10 : 0;
  // two forms no map was ever written for (Placetta fills them by code, src/forms/fill.ts): what Odelia writes on her own,
  // against the line each box is in that code
  const unseen: Record<string, Record<string, string>> = {
    "src/forms/pdf/irs-fss4-2026-12.pdf": { "f1_2[0]": "legal_name|", "f1_3[0]": "dba|", "f1_5[0]": "mailing|street", "f1_6[0]": "mailing|citystatezip", "f1_31[0]": "opening_date|date", "c1_4[0]": "entity_type|check", "c1_4[2]": "entity_type|check", "c1_4[4]": "entity_type|check" },
    "src/forms/pdf/cbp-5106.pdf": { "Importer[0]": "dba|", "Address[0]": "mailing|street", "City[0]": "mailing|city", "State[0]": "mailing|state", "Zip[0]": "mailing|zip", "Address[3]": "address|street", "City[1]": "address|city", "State[1]": "address|state", "Zip[1]": "address|zip", "Company[4]": "entity_type|check", "Company[0]": "entity_type|check", "FaxNumber[0]": "fax|", "Website[0]": "website|" },
  };
  const held: Record<string, unknown> = {};
  for (const [file, want] of Object.entries(unseen)) {
    if (!existsSync(new URL(file, root))) continue;
    const reads = await readPdf(new URL(file, root).pathname), g = readForm(reads.map(r => r.box));
    const wrote = reads.map((r, i) => [r.box.name.split(".").pop()!, g[i]] as const).filter(([, x]) => x.sure && x.concept);
    const right = wrote.filter(([n, x]) => want[n] && same(`${x.concept}|${x.pick}`, want[n])).length;
    held[file.split("/").pop()!] = { boxes: reads.length, written_on_her_own: wrote.length, right, missed: Object.keys(want).filter(n => !wrote.some(([m]) => m === n)) };
  }
  const report = {
    built: new Date().toISOString().slice(0, 10), forms: corpus.length,
    boxes_with_an_answer_another_form_asks_too: shared,
    sure: { ...sure, wrong: sure.wrong, same_as_map_pct: pct(sure.same_as_map, sure.written), covers_pct: pct(sure.same_as_map, shared) },
    confirm: { ...confirm, wrong: confirm.wrong.slice(0, 80), same_as_map_pct: pct(confirm.same_as_map, confirm.written) },
    entity_tick_boxes: { ticked_by_kind: ticks, right: tickRight },
    never_mapped: held,
  };
  writeFileSync(new URL("docs/eval-forms.json", root), JSON.stringify(report, null, 1) + "\n");
  console.log(`${corpus.length} forms held out one at a time. Sure (both readers agree): wrote ${sure.written}, ${sure.same_as_map} the same as the hand-checked map (${report.sure.same_as_map_pct}%), covering ${report.sure.covers_pct}% of the ${shared} boxes that hold an answer another form asks too.`);
  console.log(`To confirm (one reader): wrote ${confirm.written}, ${confirm.same_as_map} the same (${report.confirm.same_as_map_pct}%). Entity tick boxes: ${tickRight} of ${ticks}.`);
  console.log("Never mapped:", JSON.stringify(held));
} else {
  const m: Model = train(examples(), stamp);
  const body = JSON.stringify(m);
  if (mode === "--check") {
    const have = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) as Model : null;
    if (have?.built !== stamp) { console.error(`src/forms/learned.json is out of date with the maps (have ${have?.built ?? "none"}, the maps teach ${stamp}): run npm run forms:learn`); process.exit(1); }
    console.log(`learned.json matches the maps (${m.forms} forms, ${m.boxes} boxes)`);
  } else {
    writeFileSync(OUT, body + "\n");
    console.log(`learned from ${m.forms} forms, ${m.boxes} boxes, ${Object.keys(m.classes).length} kinds of box, ${(body.length / 1024).toFixed(0)} KB`);
  }
}
