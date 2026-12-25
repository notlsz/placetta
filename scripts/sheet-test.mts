// npm run test:sheet: the form drawn on the screen says what the filed form says (src/sheet.ts, src/SheetView.tsx). For
// every form in the library that Placetta fills: every write its own code makes has a place on the agency's page, inside
// it; every line that can be asked has somewhere to look; the words fit their box; and the camera never leaves the page.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { FORMS } from "../src/forms/registry.ts";
import { fillable, linesOf, pdfFile, placedLines, valuesOf } from "../src/forms/fill.ts";
import { MAPS } from "../src/forms/maps/index.ts";
import { sheetGeo } from "../src/forms/render.ts";
import { camera, inkOf, inOrder, lookAt, mainPage, spotsFor } from "../src/sheet.ts";
import type { Field } from "../src/model.ts";
import { sample } from "./forms-samples.mts";

const opened: string[] = [];
let fail = 0, forms = 0, writes = 0, lines = 0; const bad = (m: string) => { fail++; console.log("FAIL " + m); };
const blank = await PDFDocument.create(), font = await blank.embedFont(StandardFonts.Helvetica), width = (s: string, z: number) => { try { return font.widthOfTextAtSize(s, z); } catch { return s.length * z * .5; } };
// a window that isn't measured yet, or a line that is nowhere, is still a place to look from
for (const win of [{ w: 0, h: 0 }, { w: NaN, h: 300 }, { w: 4000, h: 40 }]) for (const how of ["whole", "wide", "close"] as const) { const c = camera({ w: 612, h: 792, t: [1, 0, 0, -1, 0, 792] }, win, null, how); if (![c.x, c.y, c.s].every(Number.isFinite) || c.s <= 0) bad(`the camera in ${win.w}x${win.h} is ${JSON.stringify(c)}`); }
const only = process.argv.slice(2).find(x => !x.startsWith("-"));
/* The forms drawn ahead (src/stills): their picture is made by hand from the PDF (scripts/sheet-still.py), so a new
   revision of the form has to fail here until it's drawn again. --still writes the boxes beside the picture. */
const STILLS = readdirSync("src/stills").filter(x => x.endsWith(".webp")).map(x => x.replace(/\.webp$/, "")), write = process.argv.includes("--still");
for (const f of FORMS.filter(x => fillable(x.id) && (!only || x.id === only))) {
  const file = pdfFile(f.id)!, bytes = new Uint8Array(readFileSync(file.startsWith("pdf/") ? `src/forms/${file}` : `public/forms/${file}`)), of = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const doc = await getDocument({ data: bytes, verbosity: 0, useSystemFonts: true, isEvalSupported: false }).promise, geo = await sheetGeo(doc);
  forms++;
  if (STILLS.includes(f.id)) {
    const at = `src/stills/${f.id}.json`, now = JSON.stringify({ of, page: 0, geo });
    if (write) writeFileSync(at, now);
    if (!existsSync(at) || readFileSync(at, "utf8") !== now) bad(`${f.id}: its picture in src/stills isn't of the form as it is now (python3 scripts/sheet-still.py ${f.id})`);
  }
  const values = valuesOf(f.fields.map(x => ({ id: x.id, label: x.label, value: sample(f, x, "a") }) as Field)), wrote = linesOf(f.id, values), ink = inkOf(wrote, geo, width);
  const names = new Set(geo.boxes.map(b => b.name)), lost = wrote.filter(w => w.kind !== "draw" && !names.has(w.name));
  if (lost.length) bad(`${f.id}: ${lost.length} of ${wrote.length} answers have no box on the page (${lost.slice(0, 3).map(w => (w as { name: string }).name).join(", ")})`);
  writes += wrote.length;
  for (const i of ink) { const p = geo.pages[i.page]; if (i.x < -2 || i.y < -2 || i.x > p.w + 2 || i.y > p.h + 2) { bad(`${f.id}: "${i.t ?? "a tick"}" (${i.id}) lands off page ${i.page + 1}`); break; } }
  const read = inOrder(ink); if (read.length !== ink.length || read.some((i, n) => n > 0 && (i.page < read[n - 1].page || (i.page === read[n - 1].page && i.y < read[n - 1].y - 4.01)))) bad(`${f.id}: not written from the top of the page down`);
  const placed = placedLines(f.id);
  // it opens on its own first page: past a cover sheet, never past a page of its own
  const on = f.fields.filter(x => placed.has(x.id)).map(x => ({ id: x.id, cover: /^cover\b/i.test(x.line ?? ""), pages: [...new Set(spotsFor({ id: x.id, label: x.label.en, options: x.options }, MAPS[f.id]?.boxes[x.id], v => linesOf(f.id, { [x.id]: v }), geo).map(r => r.page))] })), main = mainPage(on);
  if (process.argv.includes("--pages") && only) for (const l of on) console.log(" ", l.id, l.cover ? "(cover)" : "", l.pages.map(n => n + 1).join(","));
  if (main) { const skipped = on.filter(l => !l.cover && l.pages.length === 1 && l.pages[0] < main); opened.push(`${f.id} page ${main + 1}`); if (skipped.length) bad(`${f.id}: opens on page ${main + 1}, past ${skipped.map(l => l.id)}`); }
  for (const x of f.fields.filter(x => placed.has(x.id))) {
    lines++;
    const area = lookAt({ id: x.id, label: x.label.en, options: x.options }, MAPS[f.id]?.boxes[x.id], v => linesOf(f.id, { [x.id]: v }), geo);
    if (!area) { bad(`${f.id}: nowhere to look for ${x.id} (${x.label.en.slice(0, 60)})`); continue; }
    const p = geo.pages[area.page];
    // what's left to the owner's pen is marked on its own boxes, and only there
    const spots = spotsFor({ id: x.id, label: x.label.en, options: x.options }, MAPS[f.id]?.boxes[x.id], v => linesOf(f.id, { [x.id]: v }), geo);
    if (!spots.length || spots.some(s => { const g = geo.pages[s.page]; return !g || s.w <= 0 || s.h <= 0 || s.x < -2 || s.y < -12 || s.x + s.w > g.w + 12 || s.y + s.h > g.h + 12; })) bad(`${f.id}: ${x.id} has no box to mark by hand (${JSON.stringify(spots.slice(0, 2))})`);
    for (const win of [{ w: 560, h: 460 }, { w: 1040, h: 900 }, { w: 358, h: 230 }, { w: 288, h: 180 }]) for (const how of ["whole", "wide", "close"] as const) for (const tip of [undefined, area.x + 4, area.x + area.w + 60]) {
      const c = camera(p, win, area, how, tip), vw = win.w / c.s, vh = win.h / c.s, edge = 24 / c.s, at = `${f.id}: ${x.id}, ${how} in ${win.w}x${win.h}`;
      if (![c.x, c.y, c.s].every(Number.isFinite) || c.s <= 0) { bad(`${at}: the camera is nowhere (${JSON.stringify(c)})`); break; }
      // the page fills the window or is centered in it: never a page pushed off its desk
      if (c.x < Math.min(-edge, (p.w - vw) / 2) - .1 || c.x + vw > Math.max(p.w + edge, (p.w + vw) / 2) + .1 || c.y < Math.min(-edge, (p.h - vh) / 2) - .1 || c.y + vh > Math.max(p.h + edge, (p.h + vh) / 2, vh) + .1) { bad(`${at}: the camera leaves the page (${JSON.stringify(c)})`); break; }
      // and the line is in it: where its words start, or where they're being written
      const seen = tip != null && how === "close" ? tip : area.x;
      if (how !== "whole" && (seen < c.x - .1 || Math.min(seen, p.w) > c.x + vw + .1 || area.y > c.y + vh || area.y + area.h < c.y)) { bad(`${at}: the line isn't in its own view (${JSON.stringify(c)}, ${JSON.stringify(area)})`); break; }
      if (how === "whole" && (c.y > .1 || c.y + vh < p.h - .1)) { bad(`${at}: not the whole page`); break; }
    }
  }
  await doc.loadingTask?.destroy?.();
}
console.log(`${fail ? "" : "ok   "}${forms} forms, ${writes} answers and ${lines} lines: ${fail ? fail + " problems" : "each at its place on the agency's page"}`);
if (process.argv.includes("--pages")) console.log(`not on the first page: ${opened.join(", ")}`);
process.exit(fail ? 1 : 0);
