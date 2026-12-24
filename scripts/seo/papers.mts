// The agencies' own forms as the website draws them: one page of the real PDF as a light grey picture, and where each
// answer lands on it, taken from the code that fills a customer's form (src/forms/fill.ts linesOf, boxes.ts layout). So
// the website can't show an answer the product doesn't write, nor on another line. `npm run seo:papers` after a form's
// PDF or map changes; site/img/paper/ is committed, and `npm run test:doors` runs it with --check. The drawing needs
// pdftoppm and Python's Pillow, so it's done by hand, never by the build.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { FORMS } from "../../src/forms/registry.ts";
import { linesOf, pdfFile, signSpotOf, valuesOf } from "../../src/forms/fill.ts";
import { layout } from "../../src/forms/boxes.ts";
import type { Field } from "../../src/model.ts";
import { sample } from "../forms-samples.mts";

type Paper = { id: string; page?: number; crop: [number, number, number, number]; set?: Record<string, string>; tel?: string; seals?: [number, number, number, number][] };
const check = process.argv.includes("--check"), out = "site/img/paper", DPI = 120;   // --check: the committed answers are still the product's
const PAPERS: Paper[] = JSON.parse(readFileSync("scripts/seo/papers.json", "utf8"));
mkdirSync(out, { recursive: true });
let stale = 0;

/** The tests' example shop, as the website tells it: its name there, a street of no one's in particular, an address at
 *  nobody's mail server, the IRS's own example number. */
const own = (s: string) => s.replace(/1250 N First St, Suite 100, San Jose, CA 95112/g, "100 Main St, Suite 8, Irvine, CA 92604")
  .replace(/\b\d+[-\d]* (?:[NSEW]{1,2} )?[A-Z0-9][\w']*(?: [A-Z][\w']*)* (?:St|Ave|Blvd|Rd|Pkwy|Hwy|Dr|Pl|Park)\b(?: [NS][EW]\b)?/g, "100 Main St").replace(/\b(?:Suite|Unit|Store|Apt) [\w-]+/g, "Suite 8")
  .replace(/Lotus Tea(?: House)?\b/g, "Qinghuan Tea House").replace(/[\w.]+@[\w-]+\.\w+/g, "mei@qinghuan.example")
  .replace(/11\/02\/2026/g, "03/01/2027").replace(/11\/15\/2026/g, "03/15/2027")
  .replace(/(www\.)?lotustea(house)?\.(com|example)/gi, "qinghuan.example").replace(/93-4567890/g, "12-3456789").replace(/934567890/g, "123456789");
const r1 = (n: number) => Math.round(n * 10) / 10;

for (const P of PAPERS) {
  const form = FORMS.find(f => f.id === P.id); if (!form) throw new Error(`${P.id}: not in the registry`);
  const file = pdfFile(P.id)!, path = file.startsWith("pdf/") ? `src/forms/${file}` : `public/forms/${file}`, page = P.page ?? 0, [cx, cy, cw, ch] = P.crop;
  const doc = await PDFDocument.load(readFileSync(path), { ignoreEncryption: true }), font = await doc.embedFont(StandardFonts.Helvetica), pages = doc.getPages(), H = (n: number) => pages[n].getHeight();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const boxes = new Map<string, any>(doc.getForm().getFields().map(f => [f.getName(), f]));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pageOf = (wd: any) => { const ref = wd.P(), n = pages.findIndex(x => x.ref === ref); return n >= 0 ? n : pages.findIndex(x => { const a = x.node.Annots(); if (a) for (let i = 0; i < a.size(); i++) if (a.lookup(i) === wd.dict) return true; return false; }); };
  const values = valuesOf(form.fields.map(f => ({ id: f.id, label: f.label, value: own(P.set?.[f.id] ?? sample(form, f, "a")).replace(/\(408\)/g, `(${P.tel ?? "408"})`) }) as Field)), wrote = linesOf(P.id, values);
  const place = (v: string) => { const m = /(?:^|,\s*)([A-Z][A-Za-z .]+),\s*([A-Z]{2})\s+\d{5}/.exec(v); return m ? [m[1], m[2]] : null; };
  const [city, st] = Object.values(values).map(place).find(Boolean) ?? ["", ""];
  /** Which of a visitor's own words stand in this box: their store's name, their city, their state. */
  const key = (t: string) => (/^qinghuan tea house( llc)?$/i.test(t) ? "n" : t === city ? "c" : t === st ? "s" : place(t) ? "a" : "");
  type Row = { p: number; x: number; y: number; w: number; h: number; s?: number; t?: string; c?: number };
  const all: Row[] = [];
  for (const w of wrote) {
    if (w.kind === "draw") {
      const s = w.at.size ?? 10;
      if (w.v === "X") all.push({ p: w.at.page, x: w.at.x, y: H(w.at.page) - w.at.y - s * .72, w: s * .67, h: s * .72 });
      else for (const q of layout(w.at, w.v, (v, z) => font.widthOfTextAtSize(v, z))) all.push({ p: q.page, x: q.x, y: H(q.page) - q.y, w: w.at.w ?? font.widthOfTextAtSize(q.text, q.size), h: q.size, s: q.size, t: q.text });
      continue;
    }
    const f = boxes.get(w.name); if (!f) continue;
    const ws = f.acroField.getWidgets();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const at = w.kind === "radio" ? ws.findIndex((x: any) => { const v = x.getOnValue?.(); return v && (v.decodeText?.() === w.v || String(v) === `/${w.v}`); }) : 0;
    const wd = ws[at < 0 ? 0 : at], r = wd.getRectangle(), p = pageOf(wd); if (p < 0) continue;
    const b = { p, x: Math.min(r.x, r.x + r.width), y: H(p) - Math.max(r.y, r.y + r.height), w: Math.abs(r.width), h: Math.abs(r.height) };
    if (w.kind === "check" || w.kind === "radio") { all.push(b); continue; }
    const v = f.getMaxLength?.() ? w.v.slice(0, f.getMaxLength()) : w.v, comb = f.isCombed?.() ? f.getMaxLength() : 0;
    const s = Math.max(5.5, Math.min(10.5, b.h * .74, (b.w - 3) / Math.max(.01, font.widthOfTextAtSize(v, 1))));
    all.push({ ...b, x: b.x + (comb ? 0 : 2), y: b.y + (f.isMultiline?.() && b.h > 24 ? s + 2 : b.h / 2 + s * .35), s, t: v, ...(comb ? { c: comb } : {}) });
  }
  const seen = all.filter(i => i.p === page && i.y > cy && i.y < cy + ch && i.x >= cx - 2 && i.x < cx + cw).sort((a, b) => a.y + (a.t ? 0 : a.h) - b.y - (b.t ? 0 : b.h) || a.x - b.x);
  const on = seen.map(i => i.t === undefined ? [r1(i.x - cx), r1(i.y - cy), r1(i.w), r1(i.h)] : [r1(i.x - cx), r1(i.y - cy), r1(i.s!), i.t, key(i.t), r1(i.w), ...(i.c ? [i.c] : [])]);
  const spot = signSpotOf(P.id), sign = spot && spot.page === page ? [r1(spot.x - cx), r1(H(page) - spot.y - spot.h - cy), r1(spot.w), r1(spot.h)] : undefined;
  const name = on.find(r => r[4] === "n");
  if (!name) throw new Error(`${P.id}: the store's name isn't on page ${page + 1}`);
  const text = JSON.stringify({ w: cw, h: ch, n: all.length, y: name[1], on, ...(sign ? { sign } : {}) }), at = `${out}/${P.id}`;
  if (check) { const had = existsSync(`${at}.json`) ? readFileSync(`${at}.json`, "utf8") : "", ok = had === text && existsSync(`${at}.webp`); if (!ok) { stale++; console.log(`FAIL ${P.id}: the website draws other answers than the product writes. Run npm run seo:papers, then npm run seo.`); } continue; }
  const k = DPI / 72, px = (n: number) => String(Math.round(n * k));
  execFileSync("pdftoppm", ["-gray", "-png", "-r", String(DPI), "-f", String(page + 1), "-l", String(page + 1), "-x", px(cx), "-y", px(cy), "-W", px(cw), "-H", px(ch), "-singlefile", path, at], { stdio: "ignore" });
  // the agency's seal and logo are left off: Placetta isn't the agency, and several states allow their seal no commercial use
  const seals = (P.seals ?? []).map(([x, y, w, h]) => [x - cx, y - cy, x - cx + w, y - cy + h].map(n => Math.round(n * k)));
  execFileSync("python3", ["-c", "import sys,json;from PIL import Image,ImageDraw\ni=Image.open(sys.argv[1]).convert('L');d=ImageDraw.Draw(i)\nfor r in json.loads(sys.argv[3]): d.rectangle(r,fill=255)\ni.quantize(6).save(sys.argv[2],lossless=True,method=6,quality=100)", `${at}.png`, `${at}.webp`, JSON.stringify(seals)]);
  rmSync(`${at}.png`); writeFileSync(`${at}.json`, text);
  console.log(P.id.padEnd(22), `page ${page + 1} of ${pages.length}`.padEnd(14), `boxes ${all.length}`.padEnd(10), `here ${on.length}`.padEnd(9), sign ? "sign" : "", `${city} ${st}`);
}
if (check) { console.log(`${PAPERS.length - stale} of ${PAPERS.length} sheets draw the answers the product writes`); process.exit(stale ? 1 : 0); }
