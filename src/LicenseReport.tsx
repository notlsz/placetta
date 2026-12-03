import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "./ctx";
import { B, type Bi } from "./bi";
import { buildReport, LEVEL_WORDS, REPORT_NOTES, reportLede, reportName, reportSheets, STATE_WORDS, STATUS_SHORT, toneOf, type ReportLang, type ReportRow } from "./report";
import { LANES } from "./runway";
import { saveFile } from "./files";
import { daysFromNow } from "./time";
import { I, Select } from "./ui";
import "./report.css";

/* The license report (src/report.ts), opened from Licenses: one location's licenses and permits as a document to keep
   or send to a landlord, a franchisor or a lender. English, Chinese, or both side by side.

   Both downloads are real files, made here in the browser, so they work on a phone and inside another app's browser,
   where a print dialog doesn't: "Download PDF" is the same paper drawn as a PDF (src/reportPdf.ts), and "Spreadsheet"
   is an .xlsx workbook with every field (src/xlsx.ts). If the PDF's Chinese font can't be fetched, the browser's own
   print dialog is the fallback (the app is hidden in print while the report is open), never a PDF with holes in it. */

const LANGS: { k: ReportLang; l: string }[] = [{ k: "en", l: "English" }, { k: "zh", l: "中文" }, { k: "both", l: "EN + 中文" }];
const LEVELS = ["federal", "state", "county", "city"] as const;
const lower = (b: Bi): Bi => B(b.en.charAt(0).toLowerCase() + b.en.slice(1), b.zh);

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
  const [store, setStore] = useState<string>(first ?? "");
  const [lang, setLang] = useState<ReportLang>(appLang);
  const [busy, setBusy] = useState<"" | "pdf" | "xlsx">("");
  const today = daysFromNow(0);
  const r = useMemo(() => buildReport(ws, today, { store: store || undefined }), [ws, today, store]);
  const box = useRef<HTMLDivElement>(null);
  const zh = appLang === "zh";
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.body.classList.add("lr-open");
    box.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => { document.body.classList.remove("lr-open"); window.removeEventListener("keydown", k); prev?.focus?.(); };
  }, [onClose]);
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
  const byLevel = LEVELS.map(l => ({ l, rows: r.rows.filter(x => x.level === l && x.status !== "held") })).filter(g => g.rows.length);
  const held = r.rows.filter(x => x.status === "held");
  const stats: { n: number; label: Bi; tone?: "ok" | "mv" | "td" }[] = [
    { n: r.counts.total, label: B("Licenses and permits", "执照与许可") }, { n: r.counts.approved, label: B("Approved", "已批准"), tone: "ok" },
    { n: r.counts.moving, label: B("Filed", "已提交"), tone: "mv" }, { n: r.counts.toDo, label: B("To do", "待办"), tone: "td" }];
  const notes = [...REPORT_NOTES];
  if (r.unconfirmed > 0) notes.splice(1, 0, B(`${r.unconfirmed} of these aren't confirmed on an official page yet: each says who to ask.`, `其中 ${r.unconfirmed} 项尚未在官方页面核实，各行已注明应向谁确认。`));
  return createPortal(
    <div className="lr-root" role="dialog" aria-modal="true" aria-label={zh ? "许可报告" : "License report"} ref={box} tabIndex={-1}>
      <div className="lr-bar">
        <div className="lr-bar-in">
          <b className="lr-bar-t">{zh ? "许可报告" : "License report"}</b>
          {stores.length > 1 && (
            <Select sz="sm" aria-label={zh ? "门店" : "Location"} value={store} onChange={e => setStore(e.target.value)}>
              <option value="">{zh ? "全部门店" : "All locations"}</option>
              {stores.map(s => <option key={s.id} value={s.id}>{zh ? s.name.zh : s.name.en}</option>)}
            </Select>
          )}
          <div className="seg lr-langs" role="group" aria-label={zh ? "报告语言" : "Report language"}>
            {LANGS.map(x => <button key={x.k} type="button" aria-pressed={lang === x.k} onClick={() => setLang(x.k)}>{x.l}</button>)}
          </div>
          <span className="lr-gap" />
          <button type="button" className="pill quiet sm lr-dl" onClick={() => void sheet()} disabled={!!busy} aria-busy={busy === "xlsx"}><I.download />{busy === "xlsx" ? (zh ? "正在生成…" : "Preparing…") : (zh ? "下载表格" : "Spreadsheet")}</button>
          <button type="button" className="pill ink sm lr-dl lr-pdf" onClick={() => void pdf()} disabled={!!busy} aria-busy={busy === "pdf"}><I.download />{busy === "pdf" ? (zh ? "正在生成…" : "Preparing…") : (zh ? "下载 PDF" : "Download PDF")}</button>
          <button type="button" className="icbtn close" onClick={onClose} aria-label={zh ? "关闭" : "Close"}><I.x /></button>
        </div>
      </div>
      <article className={"lr-paper" + (lang === "both" ? " lr-both" : "")} lang={lang === "zh" ? "zh-CN" : "en"}>
        <header className="lr-head">
          <p className="lr-brand"><b>Placetta</b><span><W lang={lang} x={B("License and permit report", "执照与许可报告")} /></span></p>
          <h1><W lang={lang} x={r.business} /></h1>
          <dl className="lr-meta">
            <div><dt><W lang={lang} x={B("Location", "门店")} /></dt><dd><W lang={lang} x={r.scope} /></dd></div>
            {r.address && <div><dt><W lang={lang} x={B("Address", "地址")} /></dt><dd>{r.address}</dd></div>}
            <div><dt><W lang={lang} x={B("As of", "截至")} /></dt><dd>{day(r.asOf, lang)}</dd></div>
          </dl>
        </header>

        <section className="lr-sum" aria-label={zh ? "概要" : "Summary"}>
          <div className="lr-stats">
            {stats.map((s, i) => <div key={i} className="lr-stat"><b>{s.n}</b><span>{s.tone && <i className={"lr-dot " + s.tone} aria-hidden="true" />}<span><W lang={lang} x={s.label} /></span></span></div>)}
          </div>
          {r.counts.total > 0 && (
            <div className="lr-prog" aria-hidden="true">
              {r.counts.approved > 0 && <i className="ok" style={{ flexGrow: r.counts.approved }} />}{r.counts.moving > 0 && <i className="mv" style={{ flexGrow: r.counts.moving }} />}{r.counts.toDo > 0 && <i className="td" style={{ flexGrow: r.counts.toDo }} />}
            </div>
          )}
          <p className="lr-lede">{reportLede(r).map((x, i) => <span key={i}><W lang={lang} x={x} /> </span>)}</p>
        </section>

        {byLevel.map((g, i) => (
          <section key={g.l} className="lr-lv">
            <h2><W lang={lang} x={LEVEL_WORDS[g.l]} /><span>{g.rows.length}</span></h2>
            {i === 0 && <div className="lr-cols" aria-hidden="true"><span><W lang={lang} x={B("License", "执照")} /></span><span><W lang={lang} x={B("Agency fee", "机构费用")} /></span><span><W lang={lang} x={B("Status", "状态")} /></span></div>}
            <div className="lr-list">{g.rows.map(x => <Row key={x.id} x={x} lang={lang} />)}</div>
          </section>
        ))}

        {held.length > 0 && (
          <section className="lr-lv">
            <h2><W lang={lang} x={B("On file", "已持有")} /><span>{held.length}</span></h2>
            <div className="lr-held">
              {held.map(x => (
                <div key={x.id} className="lr-hrow">
                  <b><W lang={lang} x={x.name} /></b>
                  <span><W lang={lang} x={x.agency} /></span>
                  <span>{x.expires ? <><W lang={lang} x={B("Expires", "到期")} /> {day(x.expires, lang)}</> : <W lang={lang} x={B("No expiry on record", "无到期记录")} />}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="lr-lv lr-rw">
          <h2><W lang={lang} x={B("Renewals in the next 90 days", "未来 90 天的续期")} /><span>{r.renewals.length}</span></h2>
          {r.renewals.length === 0 ? <p className="lr-none"><W lang={lang} x={B("Nothing renews in the next 90 days.", "未来 90 天没有需要续期的项目。")} /></p> : LANES.map(ln => {
            const items = r.renewals.filter(x => x.lane === ln.lane);
            if (!items.length) return null;
            return (
              <div key={String(ln.lane)} className={"lr-lane ln-" + ln.lane}>
                <h3><W lang={lang} x={ln.label} /></h3>
                {items.map(x => (
                  <div key={x.id} className="lr-rwi">
                    <span className="lr-rwd">{day(x.date, lang)}</span>
                    <div>
                      <b><W lang={lang} x={x.name} /></b>
                      {(x.holder || x.agency) && <small>{x.holder && <W lang={lang} x={x.holder} />}{x.holder && x.agency ? ", " : ""}{x.agency && <W lang={lang} x={x.agency} />}</small>}
                      <p><W lang={lang} x={x.next} /></p>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </section>

        <footer className="lr-foot">
          {notes.map((n, i) => <p key={i}><W lang={lang} x={n} /></p>)}
        </footer>
      </article>
    </div>,
    document.body,
  );
}

function Row({ x, lang }: { x: ReportRow; lang: ReportLang }) {
  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const src = x.source?.url;
  return (
    <article className={"lr-row lrs-" + x.status}>
      <div className="lr-main">
        <h3><W lang={lang} x={x.name} /></h3>
        {x.critical && <p className="lr-tag"><W lang={lang} x={B("Sets the opening date", "决定开业日期")} /></p>}
        <p className="lr-sub">
          <span><W lang={lang} x={B(`${x.agency.en}${x.form ? `, ${x.form.en}` : ""}`, `${x.agency.zh || x.agency.en}${x.form ? `，${x.form.zh || x.form.en}` : ""}`)} /></span>
          {x.nextRenewal ? <span><W lang={lang} x={B("Renews", "续期")} /> {day(x.nextRenewal, lang)}</span> : x.renews && <span><W lang={lang} x={B("Renewal:", "续期：")} /> <W lang={lang} x={lower(x.renews)} /></span>}
          {x.approved?.confirmation && <span><W lang={lang} x={B("Confirmation", "确认号")} /> {x.approved.confirmation}</span>}
        </p>
        {x.missing.length > 0 && <p className="lr-need"><W lang={lang} x={B(`${x.missing.length} answer${x.missing.length === 1 ? "" : "s"} still needed from you`, `还需要您提供 ${x.missing.length} 项信息`)} /></p>}
        {x.proof === "quoted" && x.source?.quote && <q className="lr-q">{x.source.quote}</q>}
        <p className="lr-srcl">
          {src ? <a className="lr-a" href={src} target="_blank" rel="noopener noreferrer">{host(src)}</a> : null}
          {x.proof === "quoted" && x.source?.checked && <span><W lang={lang} x={B("read", "核对于")} /> {day(x.source.checked, lang)}</span>}
          {x.proof === "open" && <span className="lr-open"><W lang={lang} x={B(`Not confirmed on an official page yet. Ask ${x.agency.en}.`, `尚未在官方页面核实，请向${x.agency.zh || x.agency.en}确认。`)} /></span>}
        </p>
      </div>
      <span className="lr-fee"><W lang={lang} x={x.fee} /></span>
      <span className="lr-st" title={STATE_WORDS[x.status].en}><i className={"lr-dot " + toneOf(x.status)} aria-hidden="true" /><span><W lang={lang} x={STATUS_SHORT[x.status]} /></span></span>
    </article>
  );
}
