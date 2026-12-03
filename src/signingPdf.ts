import { B, type Bi } from "./bi";
import { hex, Paper, type FontFiles } from "./pdfDoc";
import { recordSections, type SigningRecord, type Verified } from "./signingRecord";

/* The signing record (src/signingRecord.ts) as the PDF an owner downloads from Settings, Autopilot. Loaded only when
   they ask for it, so pdf-lib stays out of the Settings screen. */

/** The record as a PDF. */
export async function recordPdf(all: SigningRecord[], check: Verified | null, zh: boolean, files?: FontFiles): Promise<Uint8Array> {
  const s = all.find(r => r.kind === "autopilot_signed") ?? all[0];
  const sections = recordSections(all, check, zh);
  const L = (b: Bi) => (zh ? b.zh : b.en);
  const title = L(B("Signing record", "签署记录")), what = L(B("Autopilot authorization", "自动驾驶授权"));
  const sub = L(B("Proof of who signed, when, from where, and what they agreed to. Placetta keeps this record sealed; it can't be changed or deleted, by you or by Placetta.",
    "证明谁在何时、何地签署，以及同意了什么。快哉以封印保存此记录，您和快哉都无法更改或删除。"));
  const INK = hex("#0E1116"), INK2 = hex("#4A5360"), INK3 = hex("#8A93A0"), LINE = hex("#E6E8EC");
  const p = await Paper.open({ title: `${title}: ${what}, ${s.business ?? ""}`, subject: title, lang: zh ? "zh-CN" : "en", files, serif: true,
    text: [title, what, sub, s.business ?? "", "Placetta 快哉 /", ...sections.flatMap(x => [L(x.title), ...x.rows.flatMap(r => [L(r.k), r.v])])].join(" ") });
  const x0 = p.mx, w = p.W - p.mx * 2, kW = 150, gap = 18;
  p.text("Placetta", { x: x0, y: p.y - 2, w: 200, size: 14, bold: true, serif: true, color: INK });
  p.text(title, { x: x0, y: p.y, w, size: 9.5, color: INK3, align: "right" });
  p.y += 54;
  p.y += p.text(what, { x: x0, y: p.y, w, size: 32, bold: true, serif: true, color: INK, lh: 38 });
  if (s.business) p.y += 6 + p.text(s.business, { x: x0, y: p.y, w, size: 13, color: INK2 });
  p.y += 10 + p.text(sub, { x: x0, y: p.y, w: Math.min(w, 430), size: 9.5, color: INK3, lh: 14 });
  for (const sec of sections) {
    p.y += 26;
    p.need(46);
    p.text(L(sec.title).toUpperCase(), { x: x0, y: p.y, w, size: 8, bold: true, color: INK3 });
    p.y += 15; p.rule(x0, p.y, w, LINE); p.y += 9;
    for (const r of sec.rows) {
      const size = r.mono ? 8.5 : 10, vh = p.height(r.v, { w: w - kW - gap, size, lh: 14.5 }), kh = p.height(L(r.k), { w: kW, size: 9.5, lh: 14.5 });
      p.need(Math.max(vh, kh) + 4);
      p.text(L(r.k), { x: x0, y: p.y + 0.4, w: kW, size: 9.5, color: INK3, lh: 14.5 });
      p.text(r.v, { x: x0 + kW + gap, y: p.y, w: w - kW - gap, size, color: INK, lh: 14.5 });
      p.y += Math.max(vh, kh) + 5;
    }
  }
  return p.save((pp, n, of) => {
    pp.text(`${title} ${s.id}`, { x: x0, y: pp.H - 40, w: w - 60, size: 8, color: INK3 });
    pp.text(`${n} / ${of}`, { x: x0, y: pp.H - 40, w, size: 8, color: INK3, align: "right" });
  });
}
