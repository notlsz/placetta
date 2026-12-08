import type { Application } from "./model";
import { hex, Paper, type FontFiles } from "./pdfDoc";
import { money } from "./time";

/* The answer sheet a person downloads from an application ("Download your answers"): every line Odelia filled, to enter
   on the agency's own form. Until 2026-12-07 it was drawn by the tiny ASCII-only PDF writer in src/files.ts, which
   dropped every letter outside plain ASCII (Müller came out "Mller", São Paulo "So Paulo", a Chinese value as nothing),
   wrote a fee in pounds or euros as a bare number or in dollars, stopped at the foot of the first page without a word,
   and printed the sample workspace's "made-up data" footer on a real customer's answers. Now it is drawn on the same
   engine as the license report (src/pdfDoc.ts): every script, every line on as many pages as it takes, the fee in its
   own currency. Where the font slices can't be fetched it comes as text instead (answerSheetText), never with holes. */

const total = (a: Application) => a.fees.reduce((s, f) => s + f.amount, 0);

/** The fee line: set by the agency, none, or the total in the application's own currency. */
export function answerFee(a: Application): string {
  if (a.fees.some(f => f.tbd)) return "set by the agency";
  const t = total(a);
  return t ? money(t, (a.currency || "USD").toUpperCase()) : "No fee";
}

/** The sheet's parts, shared by the PDF and the text form. */
function parts(a: Application) {
  return {
    title: `Your answers: ${a.name.en}`,
    sub: `For ${a.form?.en ?? "the application"}, ${a.agency.en}. Enter these on the agency's own form, line by line.`,
    rows: a.fields.map(f => [f.label.en, f.value || "(not yet)"] as [string, string]),
    notes: [`Fee: ${answerFee(a)}.${a.feeNote?.en ? " " + a.feeNote.en : ""}`, `File it on the agency's site: ${a.source.url}`],
    mark: "Answer sheet. File it on the agency's own form.",
  };
}

/** The download's file name: the application's name in plain letters, accents folded ("déclaration", not "d-claration"). */
export function answerSheetName(a: Application, ext = "pdf"): string {
  const base = a.name.en.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${base || "application"}-answers.${ext}`;
}

/** The same sheet as plain text (UTF-8), for when the PDF's fonts can't be fetched. */
export function answerSheetText(a: Application): string {
  const s = parts(a);
  return [s.title, s.sub, "", ...s.rows.map(([k, v]) => `${k}: ${v}`), "", ...s.notes, "", s.mark].join("\n") + "\n";
}

/** The sheet as a PDF. Throws PdfFontsUnavailable when a character needs a font slice that can't be fetched. */
export async function answerSheetPdf(a: Application, files?: FontFiles): Promise<Uint8Array> {
  const s = parts(a);
  const INK = hex("#141413"), INK2 = hex("#5E5D59"), INK3 = hex("#87867F");
  const p = await Paper.open({ title: s.title, subject: s.mark, lang: "en", files, serif: true,
    text: [s.title, s.sub, s.mark, "Placetta /0123456789", ...s.rows.flat(), ...s.notes].join(" ") });
  const x0 = p.mx, w = p.W - p.mx * 2, kW = 170, gap = 18;
  p.text("Placetta", { x: x0, y: p.y - 2, w: 200, size: 14, bold: true, serif: true, color: INK });
  p.text(s.mark, { x: x0, y: p.y, w, size: 9.5, color: INK3, align: "right" });
  p.y += 54;
  p.y += p.text(s.title, { x: x0, y: p.y, w, size: 24, bold: true, serif: true, color: INK, lh: 30 });
  p.y += 8 + p.text(s.sub, { x: x0, y: p.y, w, size: 10, color: INK2, lh: 14.5 });
  p.y += 14;
  // a value is drawn line by line, so one longer than a page (a long description, a list of owners) turns the page
  // instead of running off its foot; its label stays with its first lines
  const LH = 14.5, vW = w - kW - gap;
  for (const [k, v] of s.rows) {
    const vls = p.lines(v, 10, vW).map(l => l.segs.map(x => x.t).join("")), kh = p.height(k, { w: kW, size: 9.5, bold: true, lh: LH });
    p.need(Math.max(kh, Math.min(vls.length, 3) * LH) + 4);
    const top = p.y, start = p.pageCount;
    p.text(k, { x: x0, y: p.y + 0.4, w: kW, size: 9.5, bold: true, color: INK, lh: LH });
    for (const l of vls) { p.need(LH); p.text(l, { x: x0 + kW + gap, y: p.y, w: vW + 1, size: 10, color: INK, lh: LH }); p.y += LH; }
    if (p.pageCount === start) p.y = Math.max(p.y, top + kh);
    p.y += 6;
  }
  p.y += 12;
  for (const [i, n] of s.notes.entries()) {
    const h = p.height(n, { w, size: 9.5, lh: 14 });
    p.need(h + 2);
    p.y += p.text(n, { x: x0, y: p.y, w, size: 9.5, color: INK2, lh: 14, ...(i === 1 && /^https?:\/\//.test(a.source.url) ? { link: a.source.url } : {}) }) + 4;
  }
  return p.save((pp, n, of) => {
    pp.text(s.title, { x: x0, y: pp.H - 40, w: w - 60, size: 8, color: INK3, max: 1 });
    pp.text(`${n} / ${of}`, { x: x0, y: pp.H - 40, w, size: 8, color: INK3, align: "right" });
  });
}
