import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "./ctx";
import { B, type Bi } from "./bi";
import { buildReport, REPORT_NOTES, reportFigures, reportLede, reportName, reportParts, reportSheets, STATE_WORDS, STATUS_SHORT, toneOf, type ReportLang, type ReportRow } from "./report";
import { LANES } from "./runway";
import { saveFile } from "./files";
import { daysFromNow } from "./time";
import { I, Select } from "./ui";
import { useLayer } from "./useLayer";
import "./report.css";

/* The license report (src/report.ts), opened from Licenses: one location's licenses and permits as a document to keep
   or send to a landlord, a franchisor or a lender. English, Chinese, or both side by side.

   Both downloads are real files, made here in the browser, so they work on a phone and inside another app's browser,
   where a print dialog doesn't: "Download PDF" is the same paper drawn as a PDF (src/reportPdf.ts), and "Spreadsheet"
   is an .xlsx workbook with every field (src/xlsx.ts). If the PDF's Chinese font can't be fetched, the browser's own
   print dialog is the fallback (the app is hidden in print while the report is open), never a PDF with holes in it. */

const LANGS: { k: ReportLang; l: string }[] = [{ k: "en", l: "English" }, { k: "zh", l: "中文" }, { k: "both", l: "EN + 中文" }];
/* "every location" as a picker value of its own: an empty value reads as a placeholder, grey, as if nothing were picked */
const ALL = "all";

function day(iso: string | undefined, lang: ReportLang): string {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const en = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const zh = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  return lang === "zh" ? zh : lang === "both" ? `${en} / ${zh}` : en;
}

/** The report's words: one language, or English with the Chinese beneath it. */
function W({ x, lang }: { x: Bi | undefined; lang: ReportLang }) {
  if (!x) return null;
  if (lang !== "both") return <>{x[lang] || x.en}</>;
  return <>{x.en}{x.zh && x.zh !== x.en && <span className="lr-zh" lang="zh-CN">{x.zh}</span>}</>;
}

export function ReportButton() {
  const { lang } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="pill quiet" onClick={() => setOpen(true)}><I.form />{lang === "zh" ? "许可报告" : "License report"}</button>
      {open && <LicenseReport onClose={() => setOpen(false)} />}
    </>
  );
}

export function LicenseReport({ onClose, store: first }: { onClose: () => void; store?: string }) {
  const { ws, lang: appLang, say } = useApp();
  const stores = ws.stores ?? [];
  const [store, setStore] = useState<string>(first ?? ALL);
  const [lang, setLang] = useState<ReportLang>(appLang);
  const [busy, setBusy] = useState<"" | "pdf" | "xlsx">("");
  const today = daysFromNow(0);
  const r = useMemo(() => buildReport(ws, today, { store: store && store !== ALL ? store : undefined }), [ws, today, store]);
  const box = useRef<HTMLDivElement>(null);
  const zh = appLang === "zh";
  // focus and Escape set up once (src/ui.tsx useLayer): a parent's re-render no longer takes focus back to the report
  useLayer(box, e => { if (e.key === "Escape") onClose(); });
  useEffect(() => { document.body.classList.add("lr-open"); return () => document.body.classList.remove("lr-open"); }, []);
  const told = (res: "saved" | "declined" | "unavailable") => { if (res === "unavailable") say(zh ? "这里无法下载文件。" : "Downloads aren't available here."); };
  const print = () => {
    const was = document.title;
    document.title = reportName(r, "pdf").replace(/\.pdf$/, "");
    try { window.print(); } finally { setTimeout(() => { document.title = was; }, 400); }
  };
  const pdf = async () => {
    if (busy) return;
    setBusy("pdf");
    try {
      const { reportPdf } = await import("./reportPdf");
      told(await saveFile(reportName(r, "pdf"), new Blob([await reportPdf(r, lang) as BlobPart], { type: "application/pdf" })));
    } catch (e) {
      if ((e as Error)?.name === "PdfFontsUnavailable") print();
      else say(zh ? "未能生成 PDF，请重试。" : "The PDF didn't come out. Try again.");
    } finally { setBusy(""); }
  };
  const sheet = async () => {
    if (busy) return;
    setBusy("xlsx");
    try {
      const { xlsx } = await import("./xlsx");
      const bytes = xlsx(reportSheets(r, lang), { title: `${r.business.en}: license and permit report` });
      told(await saveFile(reportName(r, "xlsx"), new Blob([bytes as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })));
    } catch { say(zh ? "未能生成表格，请重试。" : "The spreadsheet didn't come out. Try again."); } finally { setBusy(""); }
  };
  // the four numbers a landlord or a lender looks for first, each the same size (src/report.ts)
  const figs = reportFigures(r);
  const notes = [...REPORT_NOTES];
  if (r.unconfirmed > 0) notes.splice(1, 0, B(`${r.unconfirmed} of these aren't confirmed on an official page yet: each says who to ask.`, `其中 ${r.unconfirmed} 项尚未在官方页面核实，各行已注明应向谁确认。`));
  // the two downloads: in the bar on a wide screen, at the thumb on a phone (the same two buttons, shown once)
  const downloads = (
    <>
      <button type="button" className="pill quiet sm lr-dl" onClick={() => void sheet()} disabled={!!busy} aria-busy={busy === "xlsx"}><I.download />{busy === "xlsx" ? (zh ? "正在生成…" : "Preparing…") : (zh ? "下载表格" : "Spreadsheet")}</button>
      <button type="button" className="pill ink sm lr-dl lr-pdf" onClick={() => void pdf()} disabled={!!busy} aria-busy={busy === "pdf"}><I.download />{busy === "pdf" ? (zh ? "正在生成…" : "Preparing…") : (zh ? "下载 PDF" : "Download PDF")}</button>
    </>
  );
  return createPortal(
    <div className="lr-root" role="dialog" aria-modal="true" aria-label={zh ? "许可报告" : "License report"} ref={box} tabIndex={-1}>
      <div className="lr-bar">
        <div className="lr-bar-in">
          <b className="lr-bar-t">{zh ? "许可报告" : "License report"}</b>
          {stores.length > 1 && (
            <div className="lr-loc">
              <Select sz="sm" aria-label={zh ? "门店" : "Location"} value={store} onChange={e => setStore(e.target.value)}>
                <option value={ALL}>{zh ? `全部 ${stores.length} 家门店` : `All ${stores.length} location${stores.length === 1 ? "" : "s"}`}</option>
                {stores.map(s => <option key={s.id} value={s.id}>{zh ? s.name.zh || s.name.en : s.name.en}</option>)}
              </Select>
            </div>
          )}
          <div className="seg sm lr-langs" role="group" aria-label={zh ? "报告语言" : "Report language"}>
            {LANGS.map(x => <button key={x.k} type="button" aria-pressed={lang === x.k} onClick={() => setLang(x.k)}>{x.l}</button>)}
          </div>
          <span className="lr-gap" />
          <span className="lr-acts">{downloads}</span>
          <button type="button" className="icbtn close" onClick={onClose} aria-label={zh ? "关闭" : "Close"}><I.x /></button>
        </div>
      </div>
      <article className={"lr-paper" + (lang === "both" ? " lr-both" : "")} lang={lang === "zh" ? "zh-CN" : "en"}>
        {/* the cover: the one solid block on the paper. Whose report, the business large, where and when, then the
            answer: the sentence, the bar and the four numbers (Dec 17; src/report.css says why) */}
        <div className="lr-cover">
        <header className="lr-head">
          <p className="lr-brand"><b>Placetta</b><span><W lang={lang} x={B("License and permit report", "执照与许可报告")} /></span></p>
          {r.company && <p className="lr-co"><W lang={lang} x={r.company} /></p>}
          <h1><W lang={lang} x={r.title} /></h1>
          <dl className="lr-meta">
            {r.view === "all" && <div><dt><W lang={lang} x={B("Locations", "门店")} /></dt><dd>{r.locations}</dd></div>}
            {r.address && <div><dt><W lang={lang} x={B("Address", "地址")} /></dt><dd>{r.address}</dd></div>}
            <div><dt><W lang={lang} x={B("As of", "截至")} /></dt><dd>{day(r.asOf, lang)}</dd></div>
          </dl>
        </header>

        <section className="lr-sum" aria-label={zh ? "概要" : "Summary"}>
          <p className="lr-big"><W lang={lang} x={r.view === "store"
            ? B(`${r.counts.approved} of ${r.counts.total} approved at this location`, `本门店 ${r.counts.total} 项中已批准 ${r.counts.approved} 项`)
            : B(`${r.counts.approved} of ${r.counts.total} approved`, `${r.counts.total} 项中已批准 ${r.counts.approved} 项`)} /></p>
          {r.counts.total > 0 && (
            <div className="lr-prog" role="img" aria-label={zh ? `${r.counts.total} 项中已批准 ${r.counts.approved} 项，已提交 ${r.counts.moving} 项，待办 ${r.counts.toDo} 项` : `${r.counts.approved} approved, ${r.counts.moving} filed and ${r.counts.toDo} to do, of ${r.counts.total}`}>
              {r.counts.approved > 0 && <i className="ok" style={{ flexGrow: r.counts.approved }} />}{r.counts.moving > 0 && <i className="mv" style={{ flexGrow: r.counts.moving }} />}{r.counts.toDo > 0 && <i className="td" style={{ flexGrow: r.counts.toDo }} />}
            </div>
          )}
          <dl className="lr-figs">
            {figs.map(f => (
              <div key={f.label.en}>
                <dd>{f.value}</dd>
                <dt>{f.tone && <i className={"lr-sw " + f.tone} aria-hidden="true" />}<span><W lang={lang} x={f.label} /></span></dt>
              </div>
            ))}
          </dl>
        </section>
        </div>

        <section className="lr-after">
          {reportParts(r).length > 0 && (
            <dl className="lr-parts" aria-label={zh ? "按门店" : "By location"}>
              {reportParts(r).map(x => <div key={x.key}><dt><W lang={lang} x={x.name} /></dt><dd><W lang={lang} x={x.count} /></dd></div>)}
            </dl>
          )}
          <p className="lr-lede">{reportLede(r).map((x, i) => <span key={i}><W lang={lang} x={x} /> </span>)}</p>
        </section>

        {r.sections.map(g => (
          <section key={g.key} className="lr-lv">
            <h2><W lang={lang} x={g.title} /><span>{g.rows.length}</span></h2>
            {g.note && <p className="lr-sec-note"><W lang={lang} x={g.note} /></p>}
            <div className="lr-list">{g.rows.map(x => <Row key={x.id} x={x} lang={lang} />)}</div>
          </section>
        ))}

        <section className="lr-lv lr-rw">
          <h2><W lang={lang} x={B("Renewals in the next 90 days", "未来 90 天的续期")} /><span>{r.renewals.length}</span></h2>
          {r.renewals.length === 0 ? <p className="lr-none"><W lang={lang} x={B("Nothing renews in the next 90 days.", "未来 90 天没有需要续期的项目。")} /></p> : (
            <div className="lr-list">
              {LANES.flatMap(ln => r.renewals.filter(x => x.lane === ln.lane).map(x => (
                <article key={x.id} className="lr-row">
                  <div className="lr-main">
                    <h3><W lang={lang} x={x.name} /></h3>
                    {(x.holder || x.agency) && <p className="lr-sub">{x.holder && <W lang={lang} x={x.holder} />}{x.holder && x.agency ? ", " : ""}{x.agency && <W lang={lang} x={x.agency} />}</p>}
                    <p className="lr-note"><W lang={lang} x={x.next} /></p>
                  </div>
                  <span className={"lr-chip " + (ln.lane === "lapsed" || ln.lane === 30 ? "need" : "td")}><W lang={lang} x={ln.label} /></span>
                  <span className="lr-fee lr-date">{day(x.date, lang)}</span>
                </article>
              )))}
            </div>
          )}
        </section>

        <footer className="lr-foot">
          {notes.map((n, i) => <p key={i}><W lang={lang} x={n} /></p>)}
        </footer>
      </article>
      <div className="lr-dock">{downloads}</div>
    </div>,
    document.body,
  );
}

function Row({ x, lang }: { x: ReportRow; lang: ReportLang }) {
  if (x.status === "held") return (
    <article className="lr-row lrs-held">
      <div className="lr-main">
        <h3><W lang={lang} x={x.name} /></h3>
        <p className="lr-sub"><W lang={lang} x={x.agency} /></p>
      </div>
      <span className="lr-chip ok"><W lang={lang} x={STATUS_SHORT.held} /></span>
      <span className="lr-fee">{x.expires ? <><W lang={lang} x={B("Expires", "到期")} /> {day(x.expires, lang)}</> : <W lang={lang} x={B("No expiry on record", "无到期记录")} />}</span>
    </article>
  );
  const src = x.source?.url;
  const agency = <W lang={lang} x={x.agency} />;
  // one quiet line under the name: what's still needed, else what sets the date, else when it renews
  const note: Bi | undefined = x.missing.length ? B(`${x.missing.length} answer${x.missing.length === 1 ? "" : "s"} needed from you`, `还需要您提供 ${x.missing.length} 项信息`)
    : x.proof === "open" ? B(`Not yet confirmed on an official page. Ask ${x.agency.en}.`, `尚未在官方页面核实，请向${x.agency.zh || x.agency.en}确认。`)
    : x.critical && x.status !== "approved" ? B("Sets the opening date", "决定开业日期")
    : x.nextRenewal ? B(`Renews ${day(x.nextRenewal, "en")}`, `${day(x.nextRenewal, "zh")}续期`)
    : x.approved?.confirmation ? B(`Confirmation ${x.approved.confirmation}`, `确认号 ${x.approved.confirmation}`) : undefined;
  const warn = x.missing.length > 0 || x.proof === "open";
  return (
    <article className={"lr-row lrs-" + x.status}>
      <div className="lr-main">
        <h3><W lang={lang} x={x.name} /></h3>
        <p className="lr-sub">{src ? <a className="lr-a" href={src} target="_blank" rel="noopener noreferrer">{agency}</a> : agency}</p>
        {note && <p className={"lr-note" + (warn ? " warn" : "")}><W lang={lang} x={note} /></p>}
      </div>
      <span className={"lr-chip " + toneOf(x.status)} title={STATE_WORDS[x.status].en}><W lang={lang} x={STATUS_SHORT[x.status]} /></span>
      <span className="lr-fee"><W lang={lang} x={x.fee} /></span>
    </article>
  );
}
