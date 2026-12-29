// The rehearsal fleet's paper half (the web half is worker/filer/src/rehearse.ts): each filing whose form is a PDF, the
// agency's own file downloaded that day, read box by box as Odelia reads a form nobody mapped (src/forms/newForm.ts),
// filled for a made-up business, and every written box read back. Nothing is sent to anyone. A form with no fillable box is
// said to be flat, one its maker locked is said to be locked; neither counts as rehearsed.
//   node .rehearse-paper.mjs list.json out-dir [found.json ...]    found: the web half's results, for the PDFs it was led to
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { fillDocument, formOf, readBackPdf } from "../src/docFill";
import type { BoxSeen } from "../src/forms/meaning";
import { inOrder, newFormDraft, seen } from "../src/forms/newForm";
import { pageWords } from "../src/forms/pageWords";
import type { Workspace } from "../src/model";

const run = promisify(execFile), DAY = new Date().toISOString().slice(0, 10);
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
type Target = { id: string; url: string; pdf?: string; title: string; country: string };
type Paper = { id: string; reach: "whole" | "flat" | "locked" | "refused" | "gone" | "error"; day: string; url: string; sha?: string; pages?: number; boxes: number; filled: number; confirm: number; kept: number; asked: number; misses: { label: string; type: string; group?: string }[]; exam?: { label: string; type: string; group?: string; put?: string }[]; end: string };
const held = (id: string): boolean => createHash("sha256").update(`kept back: ${id}`).digest()[0] < 64;   // worker/filer/src/rehearse.ts held

const [listFile, out, ...found] = process.argv.slice(2);
const { targets, people } = JSON.parse(readFileSync(listFile, "utf8")) as { targets: Target[]; people: Record<string, { fields: { label: { en: string }; value: string }[] }> };
const led = new Map<string, string>(); for (const f of found) for (const r of JSON.parse(readFileSync(f, "utf8")) as { id: string; pdf?: string }[]) if (r.pdf) led.set(r.id, r.pdf);
const book = (cc: string) => ({ apps: [], facts: (people[cc] ?? people.US).fields.map((f, i) => ({ id: `f${i}`, group: "business", label: { en: f.label.en, zh: f.label.en }, value: { en: f.value, zh: f.value }, source: { en: "You told me", zh: "" } })) }) as unknown as Pick<Workspace, "facts" | "apps">;
const cut = (x: string | undefined, n: number) => (x ?? "").replace(/\s+/g, " ").trim().slice(0, n);

async function get(url: string): Promise<{ code: number; bytes: Uint8Array }> {
  try {
    const { stdout } = await run("curl", ["-sL", "--compressed", "-m", "60", "--max-filesize", "40000000", "-A", UA, "-w", "\n%{http_code}", url], { encoding: "buffer", maxBuffer: 60_000_000 });
    const i = stdout.lastIndexOf(10);
    return { code: Number(stdout.subarray(i + 1).toString()), bytes: new Uint8Array(stdout.subarray(0, i)) };
  } catch { return { code: 0, bytes: new Uint8Array() }; }
}

/** What each form's boxes say, in reading order: what a labeller marks and the reader learns from (scripts/learn/README.md). */
const says: { id: string; sha: string; country: string; boxes: BoxSeen[] }[] = [];
const words = (b: BoxSeen): BoxSeen => ({ ...b, ...(b.tip ? { tip: cut(b.tip, 200) } : {}), ...(b.printed ? { printed: cut(b.printed, 200) } : {}), ...(b.heading ? { heading: cut(b.heading, 120) } : {}), ...(b.options ? { options: b.options.slice(0, 12).map((o) => cut(o, 40)) } : {}), ...(b.at ? { at: b.at.map(Math.round) as BoxSeen["at"] } : {}) });

async function rehearse(t: Target, url: string): Promise<Paper> {
  const no = (reach: Paper["reach"], end: string, more: Partial<Paper> = {}): Paper => ({ id: t.id, reach, day: DAY, url, boxes: 0, filled: 0, confirm: 0, kept: 0, asked: 0, misses: [], end, ...more });
  const { code, bytes } = await get(url);
  if (code === 404 || code === 410) return no("gone", `the agency's site says ${code}`);
  if (code !== 200) return no(code ? "refused" : "error", code ? `the site answered ${code}` : "it didn't answer");
  if (!Buffer.from(bytes.subarray(0, 1024)).includes("%PDF")) return no("refused", "a page came instead of the PDF");
  const sha = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const doc = await getDocument({ data: bytes.slice(), verbosity: 0 }).promise, pages = doc.numPages;
  const { spots, locked } = await formOf("form.pdf", bytes);
  if (locked) return no("locked", "its maker locked it", { sha, pages });
  if (!spots.some((s) => s.kind === "box")) return no("flat", "no fillable box: it is printed, or typed over", { sha, pages });
  const read = new Map((await pageWords(doc)).map((r) => [r.key, r.box]));
  says.push({ id: t.id, sha, country: t.country, boxes: inOrder(spots).map((s) => words(seen(s, read.get(s.where)?.printed, read.get(s.where)?.heading))) });
  const d = await newFormDraft(spots, (w) => read.get(w)?.printed, book(t.country), "en", (w) => read.get(w)?.heading);
  const write = [...d.write_now.map((b) => ({ box: b.box, label: b.label, value: b.value ?? "" })), ...d.confirm_with_owner.filter((b) => b.suggested).map((b) => ({ box: b.box, label: b.label, value: b.suggested ?? "" }))].filter((b) => b.value);
  const filled = write.length ? await fillDocument("form.pdf", bytes, write) : null;
  const back = filled ? await readBackPdf(filled.bytes, write) : { checked: 0, wrong: [] };
  const put = new Map(write.map((b) => [b.box, b.value])), boxes = spots.filter((s) => s.kind === "box" || s.kind === "check" || s.kind === "choice");
  const said = (s: (typeof boxes)[number]) => { const r = read.get(s.where); return { label: cut(s.tip || r?.printed || s.label, 140), type: s.kind, ...(r?.heading ? { group: cut(r.heading, 100) } : {}) }; };
  const blank = new Set(d.left_blank_on_purpose.map((b) => b.box)), missed = boxes.filter((s) => !put.has(s.where) && !blank.has(s.where));
  return { id: t.id, reach: "whole", day: DAY, url, sha, pages, boxes: boxes.length, filled: put.size, confirm: d.confirm_with_owner.length, kept: back.checked - back.wrong.length, asked: missed.length,
    ...(held(t.id) ? { misses: [], exam: boxes.slice(0, 60).map((s) => ({ ...said(s), ...(put.has(s.where) ? { put: put.get(s.where) } : {}) })) } : { misses: missed.slice(0, 60).map(said) }), end: `${back.wrong.length} of ${back.checked} written boxes read back wrong` };
}

const jobs = targets.flatMap((t) => { const u = led.get(t.id) ?? t.pdf ?? (/\.pdf($|\?)/i.test(t.url) ? t.url : ""); return u ? [{ t, u }] : []; });
const sites = new Map<string, typeof jobs>(); for (const j of jobs) { const h = new URL(j.u).hostname; sites.set(h, [...(sites.get(h) ?? []), j]); }
const line = [...sites.values()].sort((a, b) => b.length - a.length), done: Paper[] = [];
await Promise.all(Array.from({ length: 12 }, async () => { for (let q = line.shift(); q; q = line.shift()) for (const { t, u } of q) {
  const r = await Promise.race([rehearse(t, u), new Promise<never>((_, no) => setTimeout(() => no(new Error("took over a minute and a half")), 90_000).unref())]).catch((e): Paper => ({ id: t.id, reach: "error", day: DAY, url: u, boxes: 0, filled: 0, confirm: 0, kept: 0, asked: 0, misses: [], end: cut(String(e), 140) }));
  done.push(r); await new Promise((ok) => setTimeout(ok, 500));
} }));
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/paper.json`, JSON.stringify(done));
// one copy of a form that serves several filings; the filings kept back go in a file of their own, for the marker alone
const once = [...new Map(says.sort((a, b) => (a.id < b.id ? -1 : 1)).map((s) => [s.sha, s])).values()], shas = new Set(says.filter((s) => held(s.id)).map((s) => s.sha));
for (const [name, pick] of [["teach", false], ["exam", true]] as const) writeFileSync(`${out}/${name}.json.gz`, gzipSync(JSON.stringify(once.filter((s) => shas.has(s.sha) === pick)), { level: 9 }));
const by: Record<string, number> = {}; for (const r of done) by[r.reach] = (by[r.reach] ?? 0) + 1;
console.log(`${done.length} papers`, JSON.stringify(by), `${done.reduce((n, r) => n + r.filled, 0)} of ${done.reduce((n, r) => n + r.boxes, 0)} boxes filled`);
process.exit(0);
