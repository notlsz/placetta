import { B, type Bi } from "./bi";
import { hex, Paper, type FontFiles, type Rgb } from "./pdfDoc";
import { LEVEL_WORDS, REPORT_NOTES, reportDay, reportFigures, reportLede, reportParts, STATUS_SHORT, toneOf, type Report, type ReportLang, type ReportRow, type Tone } from "./report";
import { LANES } from "./runway";

/* The license report (src/report.ts) as a PDF file: the same paper the screen shows (src/LicenseReport.tsx), drawn
   with real text and links, in English, Chinese, or both. A download, not the browser's print dialog: it works on a
   phone, inside another app's browser, and gives the same pages to everyone. Loaded only when someone asks for it. */

// the paper's palette, as on screen (src/report.css): near-black ink on white and warm greys, in one hue (Dec 17,
// second pass): the bar in ink and its tint, where a license stands in words of its tone, no badge, no block. The page
// is the white sheet. Nothing is ruled and nothing is boxed. Space divides.
const INK = hex("#141413"), INK2 = hex("#5E5D59"), INK3 = hex("#87867F");
const TONE: Record<Tone, Rgb> = { ok: hex("#3D5A27"), mv: hex("#2C5282"), need: hex("#9C4221"), td: hex("#5E5D59") };
// the top of the sheet uses the paper's own ink; the bar is one hue: ink, its tint, and the track
const ON = INK, ON2 = INK2, ON3 = INK3;
const ON_BAR: Record<Tone, Rgb> = { ok: INK, mv: hex("#A8A7A2"), need: hex("#A8A7A2"), td: hex("#ECEBE7") };
const ON_SWATCH: Record<Tone, Rgb> = { ...ON_BAR, td: hex("#DCDBD6") };
// where a license stands, as a word in its tone
const WORD: Record<Tone, Rgb> = { ok: INK2, mv: INK, need: hex("#B4541A"), td: INK3 };

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export async function reportPdf(r: Report, lang: ReportLang, files?: FontFiles): Promise<Uint8Array> {
  const both = lang === "both";
  /** One language's words, or English then Chinese as two lines. */
  const two = (x: Bi | undefined): string[] => !x ? [] : both ? (x.zh && x.zh !== x.en ? [x.en, x.zh] : [x.en]) : [x[lang as "en" | "zh"] || x.en];
  const one = (x: Bi | undefined) => two(x).join(" / ");
  const L = (en: string, zh: string) => B(en, zh);
  const title = one(L("License and permit report", "执照与许可报告"));
  const figs = reportFigures(r);
  const headline = r.view === "store"
    ? B(`${r.counts.approved} of ${r.counts.total} approved at this location`, `本门店 ${r.counts.total} 项中已批准 ${r.counts.approved} 项`)
    : B(`${r.counts.approved} of ${r.counts.total} approved`, `${r.counts.total} 项中已批准 ${r.counts.approved} 项`);

  // every string that may be drawn, so the right font slices are in before the first line is measured
  const words: string[] = [title, "Placetta 快哉 / 0123456789 年月日 $,.-:;()“”\"'", one(r.business), one(r.title), one(r.company), one(r.scope), r.address ?? "", reportDay(r.asOf, "both"), ...two(headline),
    ...r.sections.flatMap(g => [...two(g.title), ...two(g.note)]), ...reportParts(r).flatMap(x => [...two(x.name), ...two(x.count)]),
    ...["Location", "门店", "Locations", "Address", "地址", "As of", "截至", "License", "执照", "Agency fee", "机构费用", "Status", "状态", "On file", "已持有", "Renewals in the next 90 days", "未来 90 天的续期", "Expires", "到期",
      "No expiry on record", "无到期记录", "Renews", "续期", "Renewal:", "续期：", "Confirmation", "确认号", "read", "核对于", "Sets the opening date", "决定开业日期", "answers still needed from you", "还需要您提供 项信息",
      "Not confirmed on an official page yet. Ask", "尚未在官方页面核实，请向 确认。", "Nothing renews in the next 90 days.", "未来 90 天没有需要续期的项目。", "License report", "许可报告", "of these aren't confirmed on an official page yet: each says who to ask.", "其中 项尚未在官方页面核实，各行已注明应向谁确认。"],
    ...figs.flatMap(f => [f.value, ...two(f.label)]), ...reportLede(r).flatMap(two), ...REPORT_NOTES.flatMap(two), ...Object.values(LEVEL_WORDS).flatMap(two), ...Object.values(STATUS_SHORT).flatMap(two), ...LANES.flatMap(l => two(l.label)),
    ...r.rows.flatMap(x => [...two(x.name), ...two(x.agency), ...two(x.form), ...two(x.fee), ...two(x.renews), x.approved?.confirmation ?? "", x.source?.quote ?? "", x.source?.label ?? "", x.source?.url ? host(x.source.url) : ""]),
    ...r.renewals.flatMap(x => [...two(x.name), ...two(x.holder), ...two(x.agency), ...two(x.next)])];
  const p = await Paper.open({ title: `${one(r.title)}: ${title}`, subject: title, lang: lang === "zh" ? "zh-CN" : "en", text: words.join(" "), files, serif: true });
  const x0 = p.mx, w = p.W - p.mx * 2;
  // a license is one line across: its words; where it stands, in a column of its own so the badges line up down the
  // page; then the fee, ending on the paper's edge
  const padX = 0, padY = 0, rowGap = 20, chipW = both ? 150 : 96, sideW = both ? 104 : 108, gap = 12, mainW = w - padX * 2 - chipW - sideW - gap * 2, chipX = x0 + padX + mainW + gap, sideX = x0 + w - padX - sideW;

  /** Draw a Bi (one or two lines of languages) and return the height used. The second language is quieter. */
  const draw = (x: Bi | undefined, o: { x: number; y: number; w: number; size: number; bold?: boolean; serif?: boolean; color?: Rgb; lh?: number; align?: "left" | "right"; max?: number }): number => {
    let h = 0;
    two(x).forEach((t, i) => { h += p.text(t, { ...o, y: o.y + h, ...(i ? { bold: false, size: o.serif ? o.size * 0.5 : o.size * 0.92, lh: o.serif ? o.size * 0.72 : o.lh, color: o.color === INK ? INK2 : o.color === ON ? ON2 : o.color } : {}) }); });
    return h;
  };
  const tall = (x: Bi | undefined, o: { w: number; size: number; bold?: boolean; lh?: number; max?: number }) => two(x).reduce((s, t, i) => s + p.height(t, { ...o, ...(i ? { bold: false, size: o.size * 0.92 } : {}) }), 0);
  /** A section's heading. `keep` is the room its first row needs, so a heading is never left alone at the foot of a page. */
  const section = (label: Bi, n?: number, keep = 80) => {
    p.y += 34;
    p.need(keep);
    const t = two(label)[0] ?? "";
    p.text(t, { x: x0, y: p.y, w: w - 60, size: 19, bold: true, serif: true, color: INK });
    const tw = p.width(t, 19, true, true);
    const zhPart = two(label)[1];
    if (zhPart) p.text(zhPart, { x: x0 + tw + 8, y: p.y + 7, w: 120, size: 10, color: INK2 });
    if (n !== undefined) p.text(String(n), { x: x0 + tw + 8 + (zhPart ? p.width(zhPart, 10) + 8 : 0), y: p.y + 4.4, w: 40, size: 14, serif: true, color: INK3 });
    p.y += 36;
  };

  // the cover: measured first, so the ink is laid down before the words on it
  const serifTall = (x: Bi | undefined, size: number, lh: number, width: number) => two(x).reduce((sum, t, i) => sum + p.height(t, i ? { w: width, size: size * 0.5, serif: true, lh: size * 0.72 } : { w: width, size, bold: true, serif: true, lh }), 0);
  const meta: [Bi, string][] = [...(r.view === "all" ? [[L("Locations", "门店"), String(r.locations)] as [Bi, string]] : []), ...(r.address ? [[L("Address", "地址"), r.address] as [Bi, string]] : []), [L("As of", "截至"), reportDay(r.asOf, lang)]];
  // where and when, on one line where they fit: placed now, drawn after the cover
  const placed: { k: string; v: string; x: number; y: number; kw: number }[] = [];
  let mx = x0, my = 0;
  for (const [k, v] of meta) {
    const kw = p.width(one(k), 10.5) + 6, vw = Math.min(p.width(v, 10.5), w - kw);
    if (mx > x0 && mx + kw + vw > x0 + w) { mx = x0; my += 16; }
    placed.push({ k: one(k), v, x: mx, y: my, kw });
    const vh = p.height(v, { w: w - (mx - x0) - kw, size: 10.5, lh: 15 });
    mx += kw + vw + 26; if (vh > 16) { mx = x0; my += vh; }
  }
  const colW = w / figs.length, labelH = Math.max(...figs.map(f => tall(f.label, { w: colW - 20, size: 9.5, lh: 13 })));
  const headH = 52 + (r.company ? tall(r.company, { w, size: 11, lh: 15 }) + 8 : 0) + serifTall(r.title, 36, 40, w) + 14 + my + 15 + 30;
  const sumH = serifTall(headline, 26, 31, w) + (r.counts.total > 0 ? 24 : 0) + 24 + 38 + labelH;
  void headH; void sumH;   // measured for the cover block of Dec 17's first pass; the sheet itself is the cover now

  // the head
  p.text("Placetta", { x: x0, y: p.y - 2, w: 200, size: 14, bold: true, serif: true, color: ON });
  p.text(title, { x: x0, y: p.y, w, size: 9.5, color: ON3, align: "right" });
  p.y += 52;
  if (r.company) p.y += draw(r.company, { x: x0, y: p.y, w, size: 11, color: ON3, lh: 15 }) + 8;
  p.y += draw(r.title, { x: x0, y: p.y, w, size: 36, bold: true, serif: true, color: ON, lh: 40 });
  p.y += 14;
  for (const m of placed) {
    p.text(m.k, { x: m.x, y: p.y + m.y, w: m.kw, size: 10.5, color: ON3 });
    p.text(m.v, { x: m.x + m.kw, y: p.y + m.y, w: w - (m.x - x0) - m.kw, size: 10.5, color: ON, lh: 15 });
  }
  p.y += my + 15 + 30;

  // the answer, on the cover: the sentence; how far along, as one bar; the four numbers in one serif and one size
  {
    p.y += draw(headline, { x: x0, y: p.y, w, size: 26, bold: true, serif: true, color: ON, lh: 31 });
    if (r.counts.total > 0) {
      p.y += 16;
      const parts: [number, Tone][] = [[r.counts.approved, "ok"], [r.counts.moving, "mv"], [r.counts.toDo, "td"]];
      const live = parts.filter(([n]) => n > 0), free = w - 3 * (live.length - 1);
      let bx = x0;
      for (const [n, tone] of live) { const bw = Math.max(5, free * n / r.counts.total); p.bar(bx, p.y, bw, 5, ON_BAR[tone]); bx += bw + 2; }
      p.y += 5;
    }
    p.y += 24;
    figs.forEach((f, i) => {
      const fx = x0 + colW * i;
      p.text(f.value, { x: fx, y: p.y, w: colW - 8, size: 30, bold: true, serif: true, color: ON, lh: 32, max: 1 });
      if (f.tone) p.box(fx, p.y + 38 + 3.2, 6.5, 6.5, 2, { fill: ON_SWATCH[f.tone] });
      draw(f.label, { x: fx + (f.tone ? 11 : 0), y: p.y + 38, w: colW - 20, size: 9.5, color: ON2, lh: 13 });
    });
    p.y += 38 + labelH + 26;
  }
  // under the cover, on the bare paper: every location's count taken apart, then what the numbers don't say
  {
    const parts = reportParts(r);
    if (parts.length) {
      for (const x of parts) {
        const h = Math.max(draw(x.name, { x: x0, y: p.y, w: w - 170, size: 11, color: INK, lh: 15 }), draw(x.count, { x: x0 + w - 160, y: p.y, w: 160, size: 10.5, color: INK2, lh: 15, align: "right" }));
        p.y += h + 5;
      }
      p.y += 8;
    }
    for (const x of reportLede(r)) p.y += draw(x, { x: x0, y: p.y, w, size: 10.5, color: INK2, lh: 15.5 });
  }

  /** Where a license stands: its words in their tone, from `left`. Returns its height. */
  const chip = (label: Bi, tone: Tone, left: number, y: number): number => {
    const t = two(label).join("  "), tw = p.width(t, 9.5, true);
    p.text(t, { x: left, y: y + 2.5, w: tw + 2, size: 9.5, bold: true, color: WORD[tone], lh: 12, max: 1 });
    return 16;
  };
  /** One license: a name, who, a quiet note; then a badge and the fee, each in its own column, centered on the row.
   *  Drawn whole, or on the next page. */
  const card = (c: { name: Bi; sub?: Bi; note?: Bi; warn?: boolean; link?: string; chip: [Bi, Tone]; side?: Bi | string; strong?: boolean }) => {
    const sideH = (x: Bi | string | undefined) => !x ? 0 : typeof x === "string" ? p.height(x, { w: sideW, size: 9.5, lh: 13.5 }) : tall(x, { w: sideW, size: 9.5, lh: 13.5 });
    const mainH = tall(c.name, { w: mainW, size: 11, bold: true, lh: 15 }) + (c.sub ? 2 + tall(c.sub, { w: mainW, size: 9.5, lh: 13.5 }) : 0) + (c.note ? 3 + tall(c.note, { w: mainW, size: 9, lh: 13 }) : 0);
    const h = Math.max(mainH, 16, sideH(c.side)) + padY * 2;
    p.need(h);
    const top = p.y;
    let y = top + padY;
    y += draw(c.name, { x: x0 + padX, y, w: mainW, size: 11, bold: true, color: INK, lh: 15 });
    if (c.sub) {
      y += 2;
      const ah = tall(c.sub, { w: mainW, size: 9.5, lh: 13.5 });
      draw(c.sub, { x: x0 + padX, y, w: mainW, size: 9.5, color: INK2, lh: 13.5 });
      if (c.link) p.link(x0 + padX, y, mainW, ah, c.link);
      y += ah;
    }
    if (c.note) draw(c.note, { x: x0 + padX, y: y + 3, w: mainW, size: 9, color: c.warn ? TONE.need : INK3, lh: 13 });
    chip(c.chip[0], c.chip[1], chipX, top + (h - 16) / 2);
    const sy = top + (h - sideH(c.side)) / 2;
    if (typeof c.side === "string") p.text(c.side, { x: sideX, y: sy, w: sideW, size: 9.5, bold: c.strong, color: c.strong ? INK : INK2, lh: 13.5, align: "right" });
    else if (c.side) draw(c.side, { x: sideX, y: sy, w: sideW, size: 9.5, color: INK2, lh: 13.5, align: "right" });
    p.y = top + h + rowGap;
  };

  // one license: what it is and who issues it, where it stands, the fee
  const row = (x: ReportRow) => {
    const note: Bi | undefined = x.missing.length ? B(`${x.missing.length} answer${x.missing.length === 1 ? "" : "s"} needed from you`, `还需要您提供 ${x.missing.length} 项信息`)
      : x.proof === "open" ? B(`Not yet confirmed on an official page. Ask ${x.agency.en}.`, `尚未在官方页面核实，请向${x.agency.zh || x.agency.en}确认。`)
      : x.critical && x.status !== "approved" ? B("Sets the opening date", "决定开业日期")
      : x.nextRenewal ? B(`Renews ${reportDay(x.nextRenewal, "en")}`, `${reportDay(x.nextRenewal, "zh")}续期`)
      : x.approved?.confirmation ? B(`Confirmation ${x.approved.confirmation}`, `确认号 ${x.approved.confirmation}`) : undefined;
    card({ name: x.name, sub: x.agency, note, warn: x.missing.length > 0 || x.proof === "open", link: x.source?.url, chip: [STATUS_SHORT[x.status], toneOf(x.status)], side: x.fee });
  };
  // the same sections as the screen: a location's levels and what's on file, or each location, then the company's
  r.sections.forEach(g => {
    section(g.title, g.rows.length, both ? 150 : 110);
    if (g.note) p.y += draw(g.note, { x: x0, y: p.y - 18, w: Math.min(w, 420), size: 9.5, color: INK3, lh: 13 }) + 4;
    for (const x of g.rows) {
      if (x.status === "held") card({ name: x.name, sub: x.agency, chip: [STATUS_SHORT.held, "ok"], side: x.expires ? B(`Expires ${reportDay(x.expires, "en")}`, `到期 ${reportDay(x.expires, "zh")}`) : L("No expiry on record", "无到期记录") });
      else row(x);
    }
    p.y -= rowGap;
  });

  section(L("Renewals in the next 90 days", "未来 90 天的续期"), r.renewals.length);
  if (!r.renewals.length) {
    p.y += draw(L("Nothing renews in the next 90 days.", "未来 90 天没有需要续期的项目。"), { x: x0, y: p.y, w, size: 10, color: INK2, lh: 14 });
  } else {
    for (const ln of LANES) for (const x of r.renewals.filter(i => i.lane === ln.lane)) {
      const who: Bi | undefined = x.holder || x.agency ? B([x.holder?.en, x.agency?.en].filter(Boolean).join(", "), [x.holder?.zh || x.holder?.en, x.agency?.zh || x.agency?.en].filter(Boolean).join("，")) : undefined;
      card({ name: x.name, sub: who, note: x.next, chip: [ln.label, ln.lane === "lapsed" || ln.lane === 30 ? "need" : "td"], side: reportDay(x.date, lang), strong: true });
    }
    p.y -= rowGap;
  }

  // the small print
  p.y += 30;
  const notes = [...REPORT_NOTES];
  if (r.unconfirmed > 0) notes.splice(1, 0, B(`${r.unconfirmed} of these aren't confirmed on an official page yet: each says who to ask.`, `其中 ${r.unconfirmed} 项尚未在官方页面核实，各行已注明应向谁确认。`));
  p.need(notes.reduce((s, n) => s + tall(n, { w, size: 8, lh: 12 }) + 6, 0));
  for (const n of notes) p.y += draw(n, { x: x0, y: p.y, w, size: 8, color: INK3, lh: 12 }) + 6;

  const foot = lang === "zh" ? `${r.title.zh || r.title.en}，许可报告，${reportDay(r.asOf, "zh")}` : `${r.title.en}, license report, ${reportDay(r.asOf, "en")}`;
  return p.save((pp, n, of) => {
    pp.text(foot, { x: x0, y: pp.H - 40, w: w - 60, size: 8, color: INK3, max: 1 });
    pp.text(`${n} / ${of}`, { x: x0, y: pp.H - 40, w, size: 8, color: INK3, align: "right" });
  });
}
