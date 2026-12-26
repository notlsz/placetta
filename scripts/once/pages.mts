// npm run once:pages: the agencies' forms the free plan fills in (scripts/once/plan-forms.ts), each page that takes an
// answer as a picture, and where every box on it is. By hand, after a form's PDF changes: it needs pdftoppm and Python's
// Pillow, and what it makes is committed (scripts/once/pages/). The build only packs it (scripts/once/build.ts), and
// `npm run test:once` fails when a picture isn't of the form as it is now.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { linesOf, pdfFile, placedLines } from "../../src/forms/fill.ts";
import { MAPS } from "../../src/forms/maps/index.ts";
import { sheetGeo } from "../../src/forms/render.ts";
import { spotsFor } from "../../src/sheet.ts";
import { planForms } from "./plan-forms.ts";

const OUT = "scripts/once/pages", DPI = 130, only = process.argv.slice(2).find((x) => !x.startsWith("-")), r1 = (n: number) => Math.round(n * 10) / 10;
mkdirSync(OUT, { recursive: true });
const { forms } = planForms(process.env.PLAN_DIR); let size = 0, drawn = 0;
if (!only) for (const f of readdirSync(OUT)) if (!forms.has(f.replace(/(-\d+)?\.(json|webp)$/, ""))) rmSync(`${OUT}/${f}`);
for (const [id, { form }] of forms) {
  if (only && only !== id) continue;
  const path = `public/forms/${pdfFile(id)!.replace(/^pdf\//, "")}`, bytes = new Uint8Array(readFileSync(path)), of = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const doc = await getDocument({ data: bytes.slice(), verbosity: 0, useSystemFonts: true, isEvalSupported: false }).promise, geo = await sheetGeo(doc), placed = placedLines(id), on = new Set<number>();
  for (const x of form.fields) if (placed.has(x.id)) for (const s of spotsFor({ id: x.id, label: x.label.en, options: x.options }, MAPS[id]?.boxes[x.id], (v) => linesOf(id, { [x.id]: v }), geo)) on.add(s.page);
  const pages = [...on].sort((a, b) => a - b), old = existsSync(`${OUT}/${id}.json`) ? (JSON.parse(readFileSync(`${OUT}/${id}.json`, "utf8")) as { of: string; on: number[] }) : null;
  writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ of, n: doc.numPages, on: pages, p: geo.pages.map((p) => ({ w: r1(p.w), h: r1(p.h), t: p.t.map((n) => Math.round(n * 1000) / 1000) })), b: geo.boxes.filter((b) => on.has(b.page)).map((b) => ({ ...b, x: r1(b.x), y: r1(b.y), w: r1(b.w), h: r1(b.h) })) }));
  for (const n of pages) {
    const to = `${OUT}/${id}-${n + 1}.webp`; if (old?.of === of && existsSync(to) && !process.argv.includes("--again")) { size += readFileSync(to).length; drawn++; continue; }
    execFileSync("pdftoppm", ["-r", String(DPI), "-f", String(n + 1), "-l", String(n + 1), "-png", "-singlefile", path, `/tmp/once-${id}`]);
    // a printed form is a few inks on paper: kept exactly, in ten of them, it's half the size of a photograph of it, and
    // sharp. A scan isn't, and stays a photograph
    execFileSync("python3", ["-I", "-c", `from PIL import Image; import io
im=Image.open('/tmp/once-${id}.png').convert('RGB'); a=io.BytesIO(); b=io.BytesIO()
im.quantize(10,dither=Image.Dither.NONE).convert('RGB').save(a,'WEBP',lossless=True,method=6); im.save(b,'WEBP',quality=40,method=6)
open('${to}','wb').write(min(a.getvalue(),b.getvalue(),key=len))`]);
    size += readFileSync(to).length; drawn++;
  }
  console.log(`${id}: ${pages.length} of ${doc.numPages} pages (${pages.map((n) => n + 1).join(", ")})`);
}
console.log(`${drawn} pages, ${(size / 1e6).toFixed(1)} MB`);
