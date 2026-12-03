import { B, type Bi } from "./bi";
import { hex, Paper, type FontFiles, type Rgb } from "./pdfDoc";
import { LEVEL_WORDS, REPORT_NOTES, reportDay, reportLede, STATUS_SHORT, toneOf, type Report, type ReportLang, type ReportRow, type Tone } from "./report";
import { LANES } from "./runway";

/* The license report (src/report.ts) as a PDF file: the same paper the screen shows (src/LicenseReport.tsx), drawn
   with real text and links, in English, Chinese, or both. A download, not the browser's print dialog: it works on a
   phone, inside another app's browser, and gives the same pages to everyone. Loaded only when someone asks for it. */

// the paper's palette, as on screen (src/report.css): near-black ink on white, warm greys, soft badges
const INK = hex("#141413"), INK2 = hex("#5E5D59"), INK3 = hex("#87867F"), LINE = hex("#E8E6DC");
const TONE: Record<Tone, Rgb> = { ok: hex("#3D5A27"), mv: hex("#2C5282"), need: hex("#9C4221"), td: hex("#87867F") };

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export async function reportPdf(r: Report, lang: ReportLang, files?: FontFiles): Promise<Uint8Array> {
  const both = lang === "both";
  /** One language's words, or English then Chinese as two lines. */
  const two = (x: Bi | undefined): string[] => !x ? [] : both ? (x.zh && x.zh !== x.en ? [x.en, x.zh] : [x.en]) : [x[lang as "en" | "zh"] || x.en];
  const one = (x: Bi | undefined) => two(x).join(" / ");
  const L = (en: string, zh: string) => B(en, zh);
  const title = one(L("License and permit report", "执照与许可报告"));
  const stats: [number, Bi, Tone | null][] = [[r.counts.total, L("Licenses and permits", "执照与许可"), null], [r.counts.approved, L("Approved", "已批准"), "ok"], [r.counts.moving, L("Filed", "已提交"), "mv"], [r.counts.toDo, L("To do", "待办"), "td"]];
  const levels = (["federal", "state", "county", "city"] as const).map(l => ({ l, rows: r.rows.filter(x => x.level === l && x.status !== "held") })).filter(g => g.rows.length);
  const held = r.rows.filter(x => x.status === "held");

  // every string that may be drawn, so the right font slices are in before the first line is measured
  const words: string[] = [title, "Placetta 快哉 / 0123456789 年月日 $,.-:;()“”\"'", one(r.business), one(r.scope), r.address ?? "", reportDay(r.asOf, "both"),
    ...["Location", "门店", "Address", "地址", "As of", "截至", "License", "执照", "Agency fee", "机构费用", "Status", "状态", "On file", "已持有", "Renewals in the next 90 days", "未来 90 天的续期", "Expires", "到期",
      "No expiry on record", "无到期记录", "Renews", "续期", "Renewal:", "续期：", "Confirmation", "确认号", "read", "核对于", "Sets the opening date", "决定开业日期", "answers still needed from you", "还需要您提供 项信息",
      "Not confirmed on an official page yet. Ask", "尚未在官方页面核实，请向 确认。", "Nothing renews in the next 90 days.", "未来 90 天没有需要续期的项目。", "License report", "许可报告", "of these aren't confirmed on an official page yet: each says who to ask.", "其中 项尚未在官方页面核实，各行已注明应向谁确认。"],
    ...stats.flatMap(s => two(s[1])), ...reportLede(r).flatMap(two), ...REPORT_NOTES.flatMap(two), ...Object.values(LEVEL_WORDS).flatMap(two), ...Object.values(STATUS_SHORT).flatMap(two), ...LANES.flatMap(l => two(l.label)),
    ...r.rows.flatMap(x => [...two(x.name), ...two(x.agency), ...two(x.form), ...two(x.fee), ...two(x.renews), x.approved?.confirmation ?? "", x.source?.quote ?? "", x.source?.label ?? "", x.source?.url ? host(x.source.url) : ""]),
    ...r.renewals.flatMap(x => [...two(x.name), ...two(x.holder), ...two(x.agency), ...two(x.next)])];
  const p = await Paper.open({ title: `${one(r.business)}: ${title}`, subject: title, lang: lang === "zh" ? "zh-CN" : "en", text: words.join(" "), files, serif: true });
  const x0 = p.mx, w = p.W - p.mx * 2;
  const feeW = 92, stW = 112, gap = 18, mainW = w - feeW - stW - gap * 2, feeX = x0 + mainW + gap, stX = feeX + feeW + gap;

  /** Draw a Bi (one or two lines of languages) and return the height used. The second language is quieter. */
  const draw = (x: Bi | undefined, o: { x: number; y: number; w: number; size: number; bold?: boolean; serif?: boolean; color?: Rgb; lh?: number; align?: "left" | "right"; max?: number }): number => {
    let h = 0;
    two(x).forEach((t, i) => { h += p.text(t, { ...o, y: o.y + h, ...(i ? { bold: false, size: o.serif ? o.size * 0.5 : o.size * 0.92, lh: o.serif ? o.size * 0.72 : o.lh, color: o.color === INK ? INK2 : o.color } : {}) }); });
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
    if (n !== undefined) p.text(String(n), { x: x0 + tw + 8 + (zhPart ? p.width(zhPart, 10) + 8 : 0), y: p.y + 8, w: 40, size: 9.5, color: INK3 });
    p.y += 32;
  };

  // the head
  p.text("Placetta", { x: x0, y: p.y - 2, w: 200, size: 14, bold: true, serif: true, color: INK });
  p.text(title, { x: x0, y: p.y, w, size: 9.5, color: INK3, align: "right" });
  p.y += 58;
  p.y += draw(r.business, { x: x0, y: p.y, w, size: 40, bold: true, serif: true, color: INK, lh: 44 });
  p.y += 14;
  // where and when, on one line
  const meta: [Bi, string][] = [[L("Location", "门店"), one(r.scope)], ...(r.address ? [[L("Address", "地址"), r.address] as [Bi, string]] : []), [L("As of", "截至"), reportDay(r.asOf, lang)]];
  let mx = x0, my = p.y;
  for (const [k, v] of meta) {
    const kw = p.width(one(k), 10.5) + 6, vw = Math.min(p.width(v, 10.5), w - kw);
    if (mx > x0 && mx + kw + vw > x0 + w) { mx = x0; my += 16; }
    p.text(one(k), { x: mx, y: my, w: kw, size: 10.5, color: INK3 });
    const vh = p.text(v, { x: mx + kw, y: my, w: w - (mx - x0) - kw, size: 10.5, color: INK, lh: 15 });
    mx += kw + vw + 26; if (vh > 16) { mx = x0; my += vh; }
  }
  p.y = my + 34;

  // the answer in one serif line, then the three counts
  p.y += draw(B(`${r.counts.approved} of ${r.counts.total} approved.`, `${r.counts.total} 项中已批准 ${r.counts.approved} 项。`), { x: x0, y: p.y, w, size: 24, bold: true, serif: true, color: INK, lh: 29 });
  p.y += 8;
  let cx = x0;
  for (const [n, label, tone] of stats.slice(1)) {
    const t = one(B(`${n} ${label.en.toLowerCase()}`, `${label.zh} ${n}`));
    p.dot(cx + 3, p.y + 6.8, 3, tone === "td" ? hex("#C8C6BC") : TONE[tone!]);
    p.text(t, { x: cx + 11, y: p.y, w: 200, size: 10.5, color: INK2 });
    cx += 11 + p.width(t, 10.5) + 22;
  }
  p.y += 26;
  if (r.counts.total > 0) {
    const parts: [number, Tone][] = [[r.counts.approved, "ok"], [r.counts.moving, "mv"], [r.counts.toDo, "td"]];
    const live = parts.filter(([n]) => n > 0), free = w - 3 * (live.length - 1);
    let bx = x0;
    for (const [n, tone] of live) { const bw = Math.max(6, free * n / r.counts.total); p.bar(bx, p.y, bw, 3.5, tone === "td" ? hex("#E3E1D7") : TONE[tone]); bx += bw + 3; }
    p.y += 18;
  }
  for (const s of reportLede(r)) p.y += draw(s, { x: x0, y: p.y, w, size: 12, color: INK2, lh: 17.5 });

  // one row a license: what it is and who issues it, the fee, where it stands
  const row = (x: ReportRow) => {
    const note: Bi | undefined = x.missing.length ? B(`${x.missing.length} answer${x.missing.length === 1 ? "" : "s"} needed from you`, `还需要您提供 ${x.missing.length} 项信息`)
      : x.proof === "open" ? B(`Not yet confirmed on an official page. Ask ${x.agency.en}.`, `尚未在官方页面核实，请向${x.agency.zh || x.agency.en}确认。`)
      : x.critical && x.status !== "approved" ? B("Sets the opening date", "决定开业日期")
      : x.nextRenewal ? B(`Renews ${reportDay(x.nextRenewal, "en")}`, `${reportDay(x.nextRenewal, "zh")}续期`)
      : x.approved?.confirmation ? B(`Confirmation ${x.approved.confirmation}`, `确认号 ${x.approved.confirmation}`) : undefined;
    const warn = x.missing.length > 0 || x.proof === "open";
    const src = x.source?.url;
    const h = Math.max(tall(x.name, { w: mainW, size: 11, bold: true, lh: 15 }) + 2 + tall(x.agency, { w: mainW, size: 9.5, lh: 13.5 }) + (note ? tall(note, { w: mainW, size: 9, lh: 13 }) : 0),
      tall(x.fee, { w: feeW, size: 10.5, lh: 15 }), tall(STATUS_SHORT[x.status], { w: stW - 12, size: 10.5, lh: 15 }));
    p.need(h + 18);
    const top = p.y;
    let y = top;
    y += draw(x.name, { x: x0, y, w: mainW, size: 11, bold: true, color: INK, lh: 15 }) + 2;
    const ah = tall(x.agency, { w: mainW, size: 9.5, lh: 13.5 });
    draw(x.agency, { x: x0, y, w: mainW, size: 9.5, color: INK2, lh: 13.5 });
    if (src) p.link(x0, y, mainW, ah, src);
    y += ah;
    if (note) draw(note, { x: x0, y, w: mainW, size: 9, color: warn ? TONE.need : INK3, lh: 13 });
    draw(x.fee, { x: feeX, y: top + 0.3, w: feeW, size: 10.5, color: INK, lh: 15, align: "right" });
    const tone = toneOf(x.status);
    p.dot(stX + 3, top + 7.2, 3, tone === "td" ? hex("#C8C6BC") : TONE[tone]);
    draw(STATUS_SHORT[x.status], { x: stX + 12, y: top + 0.3, w: stW - 12, size: 10.5, color: INK, lh: 15 });
    p.y = top + h + 18;
  };
  levels.forEach(g => {
    section(LEVEL_WORDS[g.l], g.rows.length, both ? 150 : 110);
    p.rule(x0, p.y - 8, w, LINE, 0.6); p.y += 10;
    g.rows.forEach(row);
    p.y -= 18;
  });

  if (held.length) {
    section(L("On file", "已持有"), held.length);
    for (const x of held) {
      const exp: Bi = x.expires ? B(`Expires ${reportDay(x.expires, "en")}`, `到期 ${reportDay(x.expires, "zh")}`) : L("No expiry on record", "无到期记录");
      const h = Math.max(tall(x.name, { w: mainW * 0.55, size: 10.5, bold: true, lh: 14.5 }), tall(x.agency, { w: mainW * 0.45 + feeW, size: 9.5, lh: 14.5 }), tall(exp, { w: stW, size: 9.5, lh: 14.5 }));
      p.need(h + 4);
      draw(x.name, { x: x0, y: p.y, w: mainW * 0.55 - 10, size: 10.5, bold: true, color: INK, lh: 14.5 });
      draw(x.agency, { x: x0 + mainW * 0.55, y: p.y + 0.6, w: mainW * 0.45 + feeW, size: 9.5, color: INK2, lh: 14.5 });
      draw(exp, { x: stX, y: p.y + 0.6, w: stW, size: 9.5, color: INK2, lh: 14.5 });
      p.y += h + 11;
    }
    p.y -= 11;
  }

  section(L("Renewals in the next 90 days", "未来 90 天的续期"), r.renewals.length);
  if (!r.renewals.length) p.y += draw(L("Nothing renews in the next 90 days.", "未来 90 天没有需要续期的项目。"), { x: x0, y: p.y, w, size: 10, color: INK2 });
  else {
    const dW = both ? 150 : 96;
    for (const ln of LANES) {
      const items = r.renewals.filter(x => x.lane === ln.lane);
      if (!items.length) continue;
      p.need(40);
      p.y += draw(ln.label, { x: x0, y: p.y, w, size: 8.5, bold: true, color: ln.lane === "lapsed" || ln.lane === 30 ? TONE.need : INK3 }) + 5;
      for (const x of items) {
        const who: Bi | undefined = x.holder || x.agency ? B([x.holder?.en, x.agency?.en].filter(Boolean).join(", "), [x.holder?.zh || x.holder?.en, x.agency?.zh || x.agency?.en].filter(Boolean).join("，")) : undefined;
        const bw = w - dW - gap;
        const h = tall(x.name, { w: bw, size: 10.5, bold: true, lh: 14.5 }) + (who ? tall(who, { w: bw, size: 9, lh: 13 }) : 0) + tall(x.next, { w: bw, size: 9, lh: 13 });
        p.need(h + 4);
        p.text(reportDay(x.date, lang), { x: x0, y: p.y + 0.4, w: dW, size: 10, bold: true, color: INK, lh: 14.5 });
        let y = p.y;
        y += draw(x.name, { x: x0 + dW + gap, y, w: bw, size: 10.5, bold: true, color: INK, lh: 14.5 });
        if (who) y += draw(who, { x: x0 + dW + gap, y, w: bw, size: 9, color: INK3, lh: 13 });
        draw(x.next, { x: x0 + dW + gap, y, w: bw, size: 9, color: INK2, lh: 13 });
        p.y += h + 11;
      }
      p.y += 3;
    }
  }

  // the small print
  p.y += 30;
  const notes = [...REPORT_NOTES];
  if (r.unconfirmed > 0) notes.splice(1, 0, B(`${r.unconfirmed} of these aren't confirmed on an official page yet: each says who to ask.`, `其中 ${r.unconfirmed} 项尚未在官方页面核实，各行已注明应向谁确认。`));
  p.need(notes.reduce((s, n) => s + tall(n, { w, size: 8, lh: 12 }) + 6, 0));
  for (const n of notes) p.y += draw(n, { x: x0, y: p.y, w, size: 8, color: INK3, lh: 12 }) + 6;

  const foot = lang === "zh" ? `${r.business.zh || r.business.en}，许可报告，${reportDay(r.asOf, "zh")}` : `${r.business.en}, license report, ${reportDay(r.asOf, "en")}`;
  return p.save((pp, n, of) => {
    pp.text(foot, { x: x0, y: pp.H - 40, w: w - 60, size: 8, color: INK3, max: 1 });
    pp.text(`${n} / ${of}`, { x: x0, y: pp.H - 40, w, size: 8, color: INK3, align: "right" });
  });
}
