import { I, Menu } from "./uiBase";
export { I, Menu, Select, type MenuItem } from "./uiBase";
import { Fragment, useRef, type ReactNode } from "react";
import { ST, statRun, statTone as tone } from "./statusList";
import { createPortal } from "react-dom";
import { useLayer } from "./useLayer";
import type { Application, Doc, Level, Status } from "./model";
import { useApp } from "./ctx";
import { bytes, fmtAgo, fmtDay, money } from "./time";
import { citeLines, type Cite } from "./sources";
import { titleOf, versionOf } from "./docGroups";
import type { Key } from "./i18n";


export const LevelTag = ({ l }: { l: Level | "vault" }) => { const { t } = useApp(); return <span className={"lvl lvl-" + l}>{t(("lv_" + l) as Key)}</span>; };
/** An approved license carries the agency's seal, the same mark as Home's approval moment: Placetta's one signature. */
/** The status as a chip; an application the agency turned down reads "Denied", in the alert tone (src/severity.css). */
export const StatusChip = ({ s, a }: { s: Status; a?: Pick<Application, "filed"> }) => { const { t } = useApp(); if (a?.filed?.status === "rejected") return <span className="st st-denied">{t("s_denied")}</span>; return <span className={"st st-" + s}>{s === "approved" && <svg className="st-seal" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" /><path d="M5.2 8.2l1.9 1.9 3.8-4" /></svg>}{t(("s_" + s) as Key)}</span>; };
export const Sample = () => { const { t } = useApp(); return <span className="sample">{t("sampleTag")}</span>; };

export const feeTotal = (a: Application) => a.fees.reduce((s, f) => s + f.amount, 0);
/** The fee as the person reads it: an amount, "from $X" when the agency sets the rest, "Set by the agency", or "No fee". */
export const feeText = (a: Pick<Application, "fees" | "currency">, t: (k: Key) => string, f?: Application["fees"][number]) => {
  const n = f ? f.amount : a.fees.reduce((s, x) => s + x.amount, 0), open = f ? !!f.tbd : a.fees.some(x => x.tbd);
  return n ? money(n, a.currency) + (open ? "+" : "") : open ? t("feeTbd") : t("free");
};

/** An answer as the agent wrote it: paragraphs, "- " bullets and "1. " steps, line breaks kept. */
export function Prose({ text, cites }: { text: string; cites?: Cite[] }) {
  type Block = { list: false; lines: string[] } | { list: true; ordered: boolean; lines: string[] };
  const blocks: Block[] = [];
  let cur: Block | null = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim(), bullet = /^[-*•]\s+(.*)/.exec(line), num = /^\d+[.)]\s+(.*)/.exec(line);
    if (!line) { cur = null; continue; }
    if (bullet || num) {
      const ordered = !!num;
      if (!cur || !cur.list || cur.ordered !== ordered) blocks.push(cur = { list: true, ordered, lines: [] });
      cur.lines.push((bullet ?? num)![1]);
      continue;
    }
    // a wrapped line right after a bullet belongs to it
    if (cur?.list && /^\s{2,}/.test(raw)) { cur.lines[cur.lines.length - 1] += " " + line; continue; }
    if (!cur || cur.list) blocks.push(cur = { list: false, lines: [] });
    cur.lines.push(line);
  }
  // with sources: each sentence carries the numbers of the sources it names (src/sources.ts citeLines), the way
  // Perplexity, Harvey and Legora number theirs; hovering or focusing a number shows the quote and the day it was read
  const marked = cites?.length ? citeLines(blocks.flatMap(x => x.lines), cites) : undefined;
  let k = 0;
  const show = (s: string): ReactNode => {
    const m = marked?.[k++];
    if (!m) return s;
    return m.map((x, i) => { const body = x.text.trimEnd(); return <Fragment key={i}>{body}{x.marks.map(n => <CiteMark key={n} n={n} c={cites![n - 1]} />)}{x.text.slice(body.length)}</Fragment>; });
  };
  // a run of 3+ "Thing: where it stands" lines is a status list, not a paragraph: the name on the left, the state on
  // the right in its color (done, needs you, in progress, waiting), the way Linear and Devin show a checklist's state.
  // A line that ends a sentence (a summary like "2 of 10 done, 7 to go.") stays prose above it.
  // (src/statusList.ts holds the rule, so it is tested without a browser)
  const para = (lines: string[], key: string | number) => <p key={key}>{lines.flatMap((l, j) => (j ? [<br key={"b" + j} />, <Fragment key={j}>{show(l)}</Fragment>] : [<Fragment key={j}>{show(l)}</Fragment>]))}</p>;
  const prose = (x: Block, i: number): ReactNode => {
    if (x.list) return null;
    const run = statRun(x.lines);
    if (!run) return para(x.lines, i);
    const [a, z] = run;
    return (
      <Fragment key={i}>
        {a > 0 && para(x.lines.slice(0, a), "h")}
        <ul className="stat-l">{x.lines.slice(a, z).map((l, j) => { const m = ST.exec(l)!; const v = m[2].trim(); show(l); return <li key={j}><span className="sl-k">{m[1].trim()}</span><span className={"sl-v sl-" + tone(v)}>{v.charAt(0).toUpperCase() + v.slice(1)}</span></li>; })}</ul>
        {z < x.lines.length && para(x.lines.slice(z), "t")}
      </Fragment>
    );
  };
  return <>{blocks.map((x, i) => x.list
    ? (x.ordered ? <ol key={i} className="prose-l">{x.lines.map((l, j) => <li key={j}>{show(l)}</li>)}</ol> : <ul key={i} className="prose-l">{x.lines.map((l, j) => <li key={j}>{show(l)}</li>)}</ul>)
    : prose(x, i))}</>;
}

/** A source's number in the text: opens the page; on hover or focus, the page, the sentence Placetta read on it and
 *  the day it was read (Harvey and Perplexity show the passage behind a citation the same way). */
function CiteMark({ n, c }: { n: number; c?: Cite }) {
  const { lang } = useApp();
  if (!c) return null;
  const zh = lang === "zh";
  const site = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const read = c.read ? (zh ? `${fmtDay(c.read, lang, true)}查阅${c.from ? `（${site(c.from)}）` : ""}` : `Read ${fmtDay(c.read, lang, true)}${c.from ? ` on ${site(c.from)}` : ""}`) : "";
  const label = `${zh ? "来源" : "Source"} ${n}: ${c.title}${c.quote ? ` “${c.quote}”` : ""}${read ? ` ${read}` : ""}`;
  return (
    <sup className="cite-n">
      <a href={c.url} target="_blank" rel="noreferrer" aria-label={label}>{n}</a>
      <span className="cite-pop" role="tooltip" aria-hidden="true">
        <b>{c.title}</b><small>{site(c.url)}</small>
        {c.quote && <q>{c.quote}</q>}
        {read && <em>{read}</em>}
      </span>
    </sup>
  );
}

/** Alven-style file card: a type tile, the name, size and where it came from, and a download button.
 *  extra: something beside the download button (Documents puts the file's comments there). */
/** A file: what it is, whose it is, and its size and age, with download (and, for a filled form, its earlier versions
 *  behind a "Version 4" button, src/docGroups.ts). name: what stands where the file's name does (Documents puts its
 *  rename box there). */
export function FileCard({ d, compact, extra, older, name }: { d: Doc; compact?: boolean; extra?: ReactNode; older?: Doc[]; name?: ReactNode }) {
  const { b, t, lang, download, ws, openForm } = useApp();
  const zh = lang === "zh";
  const app = d.app ? ws.apps.find(a => a.id === d.app) : undefined;
  const ext = (d.name.includes(".") ? d.name.split(".").pop()! : d.kind).toUpperCase().slice(0, 4);
  const v = versionOf(d);
  // a filled form says it's a filled form (its version is on its button); any other file says what it is (Issued, Receipt)
  const kindLine = v ? (zh ? "已填写的表格" : "Filled form") : b(d.tag);
  const withApp = !compact && !!app;
  const meta = [withApp ? kindLine : "", bytes(d.size), fmtAgo(d.at, lang)].filter(Boolean);
  const open = (x: Doc) => {
    const n = versionOf(x)?.n;
    // the viewer shows a version it still keeps (src/forms/versions.ts keeps the last 10); an older one downloads
    if (x.app && n && ws.apps.find(a => a.id === x.app)?.versions?.some(y => y.n === n)) openForm(x.app, n);
    else download(x.id);
  };
  const history = v && older?.length ? (
    <Menu label={zh ? "版本记录" : "Version history"} buttonClass="fver" buttonLabel={zh ? `第 ${v.n} 版，查看版本记录` : `Version ${v.n}. Version history`}
      button={<><I.clock /><span className="fv-l">{zh ? `第 ${v.n} 版` : `Version ${v.n}`}</span><span className="fv-s">{`v${v.n}`}</span><svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></>}
      className="fver-wrap"
      items={[d, ...older].map((x, i) => {
        const n = versionOf(x)!.n;
        return { key: x.id, picked: i === 0, onPick: () => open(x),
          label: <span className="fver-row"><b>{zh ? `第 ${n} 版` : `Version ${n}`}{i === 0 && <em>{zh ? "最新" : "Latest"}</em>}</b><small>{fmtAgo(x.at, lang)}{zh ? "，" : ", "}{bytes(x.size)}</small></span> };
      })} />
  ) : null;
  return (
    <div className={"file" + (compact ? " compact" : "") + (extra ? " has-extra" : "")}>
      <span className={"ftile ft-" + d.kind} aria-hidden="true"><span>{ext}</span></span>
      <span className="fmeta">
        {/* a file the business uploaded keeps the name they gave it (they can rename it); one Placetta made reads as words */}
        {name ?? <b title={d.name}>{d.by === "you" ? d.name : titleOf(d)}</b>}
        <span className="fsub">{withApp ? b(app!.name) : kindLine}</span>
        <span className="finfo">
          {meta.map((m, i) => <em key={i}>{m}</em>)}
        </span>
      </span>
      <span className="fbtns">
        {history}
        {extra}
        <button type="button" className="fdl" onClick={() => download(d.id)} aria-label={t("download") + " " + d.name} title={t("download")}><I.download /></button>
      </span>
    </div>
  );
}

/** An application as an artifact you can open: the filled form, checklist and fees in one place. */
export function AppArtifact({ a }: { a: Application }) {
  const { b, lang, openApp } = useApp();
  const filled = a.fields.filter(f => f.value).length;
  return (
    <button type="button" className="artifact" onClick={() => openApp(a.id, a.fields.length ? "form" : "check")}>
      <span className="atile" aria-hidden="true"><I.form /></span>
      <span className="ameta">
        <b>{b(a.form ?? a.name)}</b>
        <span>{!a.fields.length ? (lang === "zh" ? `${b(a.agency)}，查看清单` : `${b(a.agency)}. Checklist`)
          : filled === a.fields.length ? (lang === "zh" ? `${b(a.agency)}，已全部填好` : `${b(a.agency)}. All filled`)
          : lang === "zh" ? `${b(a.agency)}，已填 ${filled}/${a.fields.length} 项` : `${b(a.agency)}. ${filled} of ${a.fields.length} fields filled`}</span>
      </span>
      <span className="achev" aria-hidden="true"><I.chevR /></span>
    </button>
  );
}

/** Centered dialog: the only surface with a shadow. Esc and the backdrop close it. */
export function Modal({ label, onClose, children, wide, className }: { label: string; onClose: () => void; children: ReactNode; wide?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  // Escape closes this window and nothing under it: the key is marked handled, so the drawer below (Sheet) leaves it
  // (Dec 5: closing Odelia's browser with Escape closed the licence drawer under it too)
  useLayer(box, e => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); onClose(); } });
  const el = (
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className={"modal" + (wide ? " wide" : "") + (className ? " " + className : "")} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>
    </div>
  );
  // on the page itself, not inside whatever card opened it: a replay opened from a filing in the chat was clipped by the
  // chat's scrolling column (Nov 2). Server rendering (tests) has no document, so it stays in place there.
  return typeof document === "undefined" ? el : createPortal(el, document.body);
}

/** Right-hand sheet for an application. */
export function Sheet({ label, onClose, children, className }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useLayer(box, e => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".modal, .voice")) onClose(); });
  return (
    <div className="scrim right" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className={"sheet" + (className ? " " + className : "")} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>
    </div>
  );
}

/** Data handling, the way Legora puts it: quietly, at the bottom. The full note lives in Settings. */
export function Footer({ full }: { full?: boolean }) {
  const { t, cloud } = useApp();
  return (
    <footer className={"foot" + (full ? " full" : "")}>
      {full ? <p><b>{t("foot_data")}</b>{t("foot_text")}</p> : <p>{t("foot_short")}</p>}
      {!cloud && <p>{t("foot_sample")}</p>}
    </footer>
  );
}

/** Legora's pill: a label, then the arrow in a white circle. "quiet" drops the circle. */
/** Without onClick it submits its form. */
export function Pill({ children, onClick, disabled, kind = "primary", sm }: { children: ReactNode; onClick?: () => void; disabled?: boolean; kind?: "primary" | "ink" | "quiet"; sm?: boolean }) {
  return (
    <button type={onClick ? "button" : "submit"} className={"pill " + kind + (sm ? " sm" : "")} onClick={onClick} disabled={disabled}>
      <span>{children}</span>{kind !== "quiet" && <i aria-hidden="true"><I.arrow /></i>}
    </button>
  );
}
