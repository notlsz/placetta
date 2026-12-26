// npm run forms:fresh [form ids…]: is the form we fill still the agency's form? Every PDF Placetta writes on is downloaded
// from the address the library gives for it and compared with our copy: the words on it, and the names and places of its
// boxes. Nightly, on GitHub's runner (.github/workflows/quality.yml), and by hand before a release that leans on a form.
//
// Until 2026-12-26 nothing asked. The nightly re-read looks for each sentence we quote, and an agency that revises a form
// keeps most of its sentences: the IRS changed Form SS-4 on December 4, Georgia its status report a year before, New
// Jersey, San Antonio and Form 5472 theirs, and all five went on being filled on last year's paper (docs/LESSONS.md).
//
// A paper that is one year's (`year` in the library: California's LLC tax voucher, Seattle's license) is still the agency's own
// file when the next year's is the one people need, so for those the next year's address is asked for too.
//
// A revised form gets a file of its own (irs-fss4-2026-12.pdf), never its old name: the server's code reaches customers an
// hour after the site does, and a browser keeps a PDF it has, so for a while old code and new paper would meet.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { pdfFile } from "../src/forms/fill.ts";
import { MAPS } from "../src/forms/maps/index.ts";
import { formById } from "../src/forms/registry.ts";

const run = promisify(execFile), only = process.argv.slice(2).filter((x) => !x.startsWith("-")), out = process.argv.includes("--json");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36", sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
type Found = { id: string; file: string; url: string; is: "same" | "saved again" | "revised" | "unread"; why?: string };

/** What a reader and a filler would see: the words of each page, and each box by name, kind and place (to a point). */
async function readPdf(bytes: Uint8Array): Promise<{ words: string[]; boxes: string[] }> {
  const doc = await getDocument({ data: bytes.slice(), verbosity: 0, useSystemFonts: true, isEvalSupported: false }).promise, words: string[] = [], boxes: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n), text = await page.getTextContent(), marks = await page.getAnnotations();
    // a list's bullet is a letter of whichever font drew it: two copies of one page can spell it two ways
    words.push(...text.items.map((i) => ("str" in i ? i.str : "")).join(" ").replace(/[^\p{L}\p{N}$%.,/()-]+/gu, " ").split(" ").filter(Boolean));
    for (const a of marks as { fieldName?: string; fieldType?: string; rect: number[] }[]) if (a.fieldName) boxes.push(`${n} ${a.fieldType} ${a.fieldName} ${a.rect.map((x) => Math.round(x)).join(",")}`);
  }
  await doc.loadingTask.destroy(); return { words, boxes };
}
/** The words that say which revision it is, as each copy prints them. */
const says = (w: string[]) => [...new Set((w.join(" ").match(/\bRev(?:ised|ision)?\.?:? ?[A-Za-z]* ?[\d/.-]{2,10}(?: \d{4})?|\b\(?R-[\d/-]{4,8}\)?|\(\d\d\/20\d\d\)/g) ?? []).map((x) => x.trim().replace(/^([^(]*)\)$/, "$1")))].slice(0, 3).join(", ");

const dir = mkdtempSync(`${tmpdir()}/placetta-fresh-`), found: Found[] = [];
async function look(id: string): Promise<Found> {
  const form = formById(id), file = pdfFile(id)?.replace(/^pdf\//, "") ?? "", to = `${dir}/${id}.pdf`;
  // the PDF's own address, or, where the library has none, the page it names, when that is the PDF itself (Orange County, Plano)
  const urls = form?.pdf ? [form.pdf] : [form?.url, form?.info].filter((x): x is string => !!x); let last: Found = { id, file, url: urls[0] ?? "", is: "unread", why: "the library has no address for it" };
  for (const url of urls) { last = await compare({ id, file, url }, to); if (last.is !== "unread") break; }
  if (!form?.year || last.is === "revised") return last;
  const y = form.year, next = last.url.replaceAll(String(y), String(y + 1)), code = next === last.url ? "" : await fetchTo(next, to);
  if (code === "200" && isPdf(to)) return { ...last, url: next, is: "revised", why: `${y + 1}'s is out, and ours is ${y}'s` };
  return new Date().getFullYear() > y ? { ...last, url: form.info, is: "revised", why: `ours is ${y}'s, and ${y + 1}'s isn't at the address its name would give: look on the agency's page` } : last;
}
const isPdf = (at: string) => /%PDF/.test(readFileSync(at).subarray(0, 1024).toString("latin1"));
/** Some hosts drop the first connection, or HTTP/2, or answer once with a page of their firewall's (Nevada): asked for once more, the old way, before it's called unread. */
async function fetchTo(url: string, to: string): Promise<string> {
  let code = ""; for (let i = 0; i < 2 && !(code === "200" && isPdf(to)); i++) code = await run("curl", [...(i ? ["--http1.1"] : []), "-sSL", "-m", "60", "--max-redirs", "6", "-A", UA, "-o", to, "-w", "%{http_code}", url]).then((r) => r.stdout.trim(), () => "no answer");
  return code;
}
async function compare(at: { id: string; file: string; url: string }, to: string): Promise<Found> {
  const { file, url } = at;
  const code = await fetchTo(url, to); if (code !== "200") return { ...at, is: "unread", why: code };
  const live = new Uint8Array(readFileSync(to)), mine = new Uint8Array(readFileSync(`public/forms/${file}`));
  if (!isPdf(to)) return { ...at, is: "unread", why: "a page, not a PDF" };
  if (sha(live) === sha(mine)) return { ...at, is: "same" };
  const [a, b] = await Promise.all([readPdf(mine), readPdf(live)]).catch(() => [null, null]); if (!a || !b) return { ...at, is: "unread", why: "couldn't be read as a PDF" };
  const words = a.words.join(" ") === b.words.join(" "), gone = a.boxes.filter((x) => !b.boxes.includes(x)).length, fresh = b.boxes.filter((x) => !a.boxes.includes(x)).length;
  if (words && !gone && !fresh) return { ...at, is: "saved again" };
  const was = says(a.words), now = says(b.words);
  return { ...at, is: "revised", why: [was !== now ? `ours says ${was || "no revision"}, theirs ${now || "no revision"}` : "", words ? "" : a.words.length === b.words.length ? "other words" : `${Math.abs(b.words.length - a.words.length)} words more or fewer`, gone || fresh ? `${gone} boxes gone or moved, ${fresh} new` : ""].filter(Boolean).join("; ") };
}
const ids = (only.length ? only : [...new Set([...Object.keys(MAPS), "irs-ss4", "cbp-5106"])]).sort(), queue = [...ids];
await Promise.all(Array.from({ length: 5 }, async () => { for (let id = queue.shift(); id; id = queue.shift()) found.push(await look(id)); }));
rmSync(dir, { recursive: true, force: true }); found.sort((a, b) => a.id.localeCompare(b.id));
const by = (is: Found["is"]) => found.filter((f) => f.is === is);
for (const f of by("revised")) console.log(`REVISED ${f.id}: ${f.why}\n        ${f.url} (ours: public/forms/${f.file})`);
for (const f of by("unread")) console.log(`unread  ${f.id}: ${f.why}  ${f.url}`);
console.log(`${by("same").length} of ${ids.length} are the agency's own file to the byte, ${by("saved again").length} the same form saved again, ${by("revised").length} revised, ${by("unread").length} not readable from here`);
if (out) writeFileSync("forms-fresh.json", JSON.stringify(found.filter((f) => f.is !== "same"), null, 1) + "\n");
process.exit(by("revised").length ? 1 : 0);
