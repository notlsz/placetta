// The forms Placetta mapped by hand, box by box, as Odelia reads them and with what each box holds: what her reader learns
// from (scripts/forms-learn.mts) and what the molds are tested on (scripts/form-molds-test.mts).
import { readFileSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { MAPS } from "../src/forms/maps/index.ts";
import { FORMS } from "../src/forms/registry.ts";
import { pageWords, type PageBox } from "../src/forms/pageWords.ts";
import { conceptOf, NONE, pickOf, type Example } from "../src/forms/meaning.ts";

export const root = new URL(`file://${process.cwd()}/`);
export type Read = PageBox;

/** Every box of a PDF as Odelia reads it (./src/forms/pageWords.ts), headings included; HEADINGS=0 reads without them. */
export async function readPdf(file: string): Promise<Read[]> {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: 0 }).promise;
  const out = await pageWords(doc);
  await (doc as any).cleanup?.();
  return process.env.HEADINGS === "0" ? out.map(r => ({ ...r, box: { ...r.box, heading: undefined } })) : out;
}

/** What the hand-checked map says each box holds: the line's answer and the part of it, keyed like readPdf's boxes. */
export function truthOf(formId: string): Map<string, { line: string; cls: string; when?: string }> {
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

/** What the rehearsal fleet brought back and a reader marked box by box: official forms nobody mapped (scripts/learn/taught.json.gz,
 *  docs/REHEARSALS.md). Never the forms kept back for the exam. */
export const fromFleet = (): Example[] => (JSON.parse(gunzipSync(readFileSync(new URL("scripts/learn/taught.json.gz", root))).toString()) as { id: string; boxes: (Example["box"] & { cls: string })[] }[])
  .flatMap(f => f.boxes.filter(b => b.cls !== SKIP).map(({ cls, ...box }) => ({ form: `fleet:${f.id}`, box, cls })));

export const SKIP = "skip";
const ENTITY = /^\^?\(?(llc|l\.?l\.?c|corporation|corp|sole|partnership|general|limited|individual|nonprofit|non-profit|trust|s.?corp|professional)/i;
export type Taught = { form: string; reads: Read[]; truth: ReturnType<typeof truthOf> };
/** Every mapped form with boxes of its own; a flat form teaches nothing about boxes: its answers are printed at spots. */
export async function taught(): Promise<Taught[]> {
  const out: Taught[] = [];
  for (const id of Object.keys(MAPS).filter(id => existsSync(new URL(`public/forms/${MAPS[id].pdf}`, root))).sort()) {
    const reads = await readPdf(new URL(`public/forms/${MAPS[id].pdf}`, root).pathname).catch((e) => { if (process.env.DEBUG) console.error(id, e); return [] as Read[]; });
    if (reads.length) out.push({ form: id, reads, truth: truthOf(id) });
  }
  return out;
}
export const examplesOf = (corpus: Taught[], skip?: string): Example[] => corpus.filter(c => c.form !== skip).flatMap(c => c.reads.map(r => ({ form: c.form, box: r.box, cls: c.truth.get(r.key)?.cls ?? NONE })).filter(e => e.cls !== SKIP).map(e => e.cls.startsWith("line:") ? { ...e, cls: NONE } : e));
